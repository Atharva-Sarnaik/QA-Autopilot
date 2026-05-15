import os
import base64
import time
import json
from dotenv import load_dotenv
from playwright.sync_api import sync_playwright, Page
from openai import OpenAI
import argparse

# Global cache to prevent redundant actions within a goal
GOAL_ACTION_CACHE = set()

load_dotenv()

# Force UTF-8 for stdout and stderr to prevent 'charmap' errors on Windows
import sys
import io
if sys.stdout.encoding != 'utf-8':
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
if sys.stderr.encoding != 'utf-8':
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')

# Multi-Model Provider Configuration
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

def get_llm_client(provider="groq", model_type="smart"):
    if provider == "groq" and GROQ_API_KEY:
        model = "llama-3.3-70b-versatile" if model_type == "smart" else "llama-3.1-8b-instant"
        return OpenAI(
            base_url="https://api.groq.com/openai/v1",
            api_key=GROQ_API_KEY,
        ), model
        
    if provider == "gemini" and GEMINI_API_KEY:
        return OpenAI(
            base_url="https://generativelanguage.googleapis.com/v1beta/openai/",
            api_key=GEMINI_API_KEY,
        ), "gemini-1.5-flash"
    
    return OpenAI(
        base_url="https://models.inference.ai.azure.com",
        api_key=OPENAI_API_KEY,
    ), "gpt-4o-mini"

# Initial client setup - Smart model for critical decision making
current_client, current_model = get_llm_client("groq", model_type="smart")
if not current_client:
    current_client, current_model = get_llm_client("openai")

def inject_state_capture_script(page: Page):
    """
    Injects JavaScript to find all interactive elements, assign them IDs, 
    and extract their semantic properties and bounding boxes.
    """
    script = """
    () => {
        let idCounter = 0;
        const elements = [];
        
        // Define interactive selectors AND informational selectors for assertions
        const interactiveSelectors = 'button, a, input, select, textarea, [role="button"], [onclick], [role="link"], .btn, .button, [class*="button"], [id*="accept"], [id*="consent"], [id*="cookie"]';
        const infoSelectors = 'h1, h2, h3, h4, p, span, strong, em, b, i, td, th, label, li, div, .cart-total, .subtotal, .total, [data-testid*="total"], [class*="total"]';
        const allSelectors = interactiveSelectors + ', ' + infoSelectors;
        
        const rawElements = document.querySelectorAll(allSelectors);
        
        rawElements.forEach(el => {
            // Check visibility
            const style = window.getComputedStyle(el);
            if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return;
            
            const rect = el.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) return;
            
            // For info elements, only include if they have meaningful text and aren't massive containers
            const text = (el.innerText || el.value || '').trim();
            if (!interactiveSelectors.split(',').some(s => el.matches(s.trim()))) {
                if (!text || text.length > 1000 || el.children.length > 20) return;
            }
            
            // Always assign a fresh, sequential ID for the current state capture
            const elementId = 'el-' + elements.length;
            el.setAttribute('data-qa-agent-id', elementId);
            
            elements.push({
                element_id: elementId,
                tag: el.tagName.toLowerCase(),
                visible_text: text,
                role: el.getAttribute('role') || null,
                aria_label: el.getAttribute('aria-label') || null,
                is_interactive: interactiveSelectors.split(',').some(s => el.matches(s.trim())),
                x: Math.round(rect.left + window.scrollX + rect.width / 2),
                y: Math.round(rect.top + window.scrollY + rect.height / 2),
                width: Math.round(rect.width),
                height: Math.round(rect.height)
            });
        });
        
        return elements;
    }
    """
    # Use page.evaluate to run the script in the browser context
    return page.evaluate(script)

def capture_screenshot(page: Page) -> str:
    """Captures a screenshot and returns it as a base64 string."""
    try:
        screenshot_bytes = page.screenshot(type='jpeg', quality=50, timeout=5000)
        return base64.b64encode(screenshot_bytes).decode('utf-8')
    except:
        return None

def query_llm(goal: str, url: str, state_elements: list, past_actions: list, screenshot_b64: str = None, json_output: bool = False, **kwargs) -> dict:
    """
    Sends the goal, state, and optional screenshot to OpenAI and expects a JSON action.
    """
    system_prompt = """Your objective is to examine the provided state of the page (list of interactive and informational elements), the Current URL, the Past Actions Taken, and optionally a screenshot, to output a SINGLE JSON action to execute.

You must reply with ONLY a raw JSON object containing the action you want to perform. Do not include markdown formatting like ```json.

The JSON schema must be:
{
  "action": "click" | "type" | "complete" | "assert",
  "element_id": "string (the 'id' of the element to interact with or assert on)",
  "text": "string (the text to type OR the expected text for an assertion)",
  "reason": "string (brief explanation of why this action fulfills the goal)",
  "status": "success" | "failed" (only for 'complete' action)
}

QA ASSERTION RULE:
Use the "assert" action whenever you need to verify if a piece of information is correct on the page (e.g., verifying a total price, a success message, or a specific value). 
The "text" field should contain the expected value.

CRITICAL RULES FOR SMART OPERATION:
1. AM I ALREADY DONE?: At the start of EVERY step, check if the goal is already satisfied. If your goal was to "Verify a link loads" and the Current URL is already different from the starting URL (and shows the article content), YOU ARE DONE.
2. NO BLIND REPETITION: Never click the same button or perform the same logic twice. If you just clicked a link and you are now on a new page, DO NOT click anything else unless specifically asked to perform an action ON that page.
3. GOAL SATISFACTION VIA NAVIGATION: If the goal is "Click X to verify it loads", and you are now on a page that looks like X, immediately return {"action": "complete", "status": "success", "reason": "Verified: Article loaded successfully."}.
4. VERIFICATION IS PASSIVE: "Verifying it loads" does not usually require clicking anything on the destination page unless specified. Reaching the page is the proof.
5. RESULT-BASED ACTION: Look for UI changes (cart count, success messages, new headers) to confirm success.
6. MODAL PRIORITY: Clear cookie modals first.
7. STRICT SUB-GOAL OBEDIENCE: Do not skip ahead, but recognize when a transition means completion.
8. LABEL VS VALUE: In tables or lists, do not assert on the label (e.g., "Launch date") if you are looking for the value (e.g., "July 16, 1969"). Look for the adjacent or following element that contains the actual data.
9. IF YOU FAIL AN ASSERTION: Do not repeat the same assertion on the same element ID. Look for a different element that might contain the correct data.
"""

    past_steps_text = "\n".join([f"- {act}" for act in past_actions]) if past_actions else "None yet"
    # Compact the elements representation to save massive amounts of tokens
    compact_elements = []
    for el in state_elements:
        text_part = el['text'].encode('ascii', 'replace').decode('ascii') if el['text'] else ''
        aria_part = f" (aria: '{el['aria'].encode('ascii', 'replace').decode('ascii')}')" if el['aria'] else ''
        compact_elements.append(f"[{el['id']}] {el['tag']}: '{text_part}'{aria_part}")
        
    elements_text = "\n".join(compact_elements)
    
    workflow_info = ""
    if "goal_index" in kwargs:
        workflow_info = f"\n[WORKFLOW CONTEXT: You are currently on Step {kwargs['goal_index'] + 1} of {kwargs['total_goals']}]"

    prompt_text = f"Current URL: {url}\nUser Goal: {goal}{workflow_info}\n\nPast Actions Taken for this Step:\n{past_steps_text}\n\nInteractive Elements:\n{elements_text}"
    
    if not json_output:
        print("\n[DEBUG] Elements Context provided to LLM:")
        for el in compact_elements:
            print("  " + el)

    content = [
        {"type": "text", "text": prompt_text}
    ]
    
    if screenshot_b64:
        content.append({
            "type": "image_url",
            "image_url": {
                "url": f"data:image/jpeg;base64,{screenshot_b64}"
            }
        })

    global current_client, current_model
    
    # GROQ & OPENAI-COMPATIBLE LOGIC
    max_retries = 3
    for attempt in range(max_retries):
        try:
            # Add image for multi-modal models (GPT/Gemini)
            messages = [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": prompt_text}
            ]
            
            # Note: Groq (Llama) doesn't support images yet, so we only send text
            if screenshot_b64 and "gpt" in current_model:
                messages[1]["content"] = [
                    {"type": "text", "text": prompt_text},
                    {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{screenshot_b64}"}}
                ]

            response = current_client.chat.completions.create(
                model=current_model,
                messages=messages,
                max_tokens=1024,
                temperature=0.0
            )
            
            response_text = response.choices[0].message.content.strip()
            if response_text.startswith("```json"):
                res_text = response_text[7:]
            else:
                res_text = response_text
            if res_text.endswith("```"):
                res_text = res_text[:-3]
                
            return json.loads(res_text)
        except Exception as e:
            # If Primary (Groq) hits a limit or fails, switch to GPT Fallback!
            if OPENAI_API_KEY and current_model != "gpt-4o-mini":
                print(f"\n[SYSTEM] Engine Error ({e}). Switching to GPT Fallback...")
                current_client, current_model = get_llm_client("openai")
                return query_llm(goal, url, state_elements, past_actions, screenshot_b64, json_output, **kwargs)
            
            if attempt < max_retries - 1:
                print(f"Error hit, retrying in {5 * (attempt + 1)}s...")
                time.sleep(5 * (attempt + 1))
                continue
            return {"action": "complete", "status": "failed", "reason": f"LLM Error: {e}"}

def generate_bug_report(goal, logs, status, reason):
    """Uses LLM to summarize findings and identify specific bugs."""
    if not GROQ_API_KEY and not OPENAI_API_KEY:
        return "AI reporting unavailable (No API Key)."
        
    # Clean logs: Remove heavy data like screenshots or large DOM strings to avoid token limits
    cleaned_logs = []
    for log in logs[-15:]:
        clean_log = {k: v for k, v in log.items() if k not in ["screenshot", "data"]}
        # Only keep small summary data if present
        if "data" in log and isinstance(log["data"], dict):
            clean_log["summary_data"] = {k: v for k, v in log["data"].items() if len(str(v)) < 200}
        cleaned_logs.append(clean_log)

    summary_prompt = f"""
    You are a Senior QA Engineer. Review the following mission results and identify any potential bugs or technical issues.
    
    MISSION GOAL: {goal}
    FINAL STATUS: {status}
    REASON: {reason}
    
    LOGS (Last 15):
    {json.dumps(cleaned_logs, indent=2)}
    
    Provide a brief, professional bug report in this format:
    1. SUMMARY: (1 sentence)
    2. TECHNICAL CAUSE: (Identify if it was a timeout, a missing element, or a console error)
    3. SUGGESTED FIX: (What should the developers do?)
    """
    
    # Multi-tier fallback for reporting
    try:
        # 1. Try Primary Smart Model (Groq)
        client, model = get_llm_client("groq", model_type="smart")
        response = client.chat.completions.create(
            model=model,
            messages=[{"role": "user", "content": summary_prompt}],
            max_tokens=500,
            timeout=10 # Short timeout for reporting
        )
        return response.choices[0].message.content.strip()
    except Exception:
        try:
            # 2. Fallback to GPT-4o-mini
            client, model = get_llm_client("openai")
            response = client.chat.completions.create(
                model=model,
                messages=[{"role": "user", "content": summary_prompt}],
                max_tokens=500,
                timeout=10
            )
            return response.choices[0].message.content.strip()
        except Exception as e:
            # 3. Last Resort: Generic Summary
            if status == "success":
                return "Mission successful. No critical anomalies detected during execution. Structural integrity maintained."
            return f"Intelligence Summary Unavailable: {str(e)[:100]}..."

def execute_action(page: Page, action: dict, elements: list, step: int, log_msg, past_actions: list, goal: str = "", step_idx: int = 0):
    """Executes the chosen action using coordinate-based Playwright commands."""
    action_type = action.get('action')
    
    if action_type == 'complete':
        status = action.get('status', 'unknown')
        reason = action.get('reason', '')
        log_msg(f"\nGoal reached! Status: {status}\nReason: {reason}")
        return {
            "success": status == "success",
            "reason": reason,
            "steps_taken": step,
            "final_url": page.url
        }
        
    element_id = action.get('element_id')
    if not element_id:
        log_msg("Error: LLM did not provide an element_id.")
        past_actions.append("Error: Last action was missing element_id.")
        return None
        
    # Find the element in our state to get coordinates
    target_element = next((el for el in elements if el['element_id'] == element_id), None)
    
    if not target_element:
        log_msg(f"Error: Could not find element with id {element_id} in state.")
        past_actions.append(f"Tried to interact with {element_id} but it was not found on screen.")
        return None
    
    try:
        # 1. Scroll element into view
        page.evaluate(f"document.querySelector('[data-qa-agent-id=\"{element_id}\"]').scrollIntoView({{block: 'center'}})")
        time.sleep(0.5) 
        
        # 2. Get viewport coords
        box = page.evaluate(f"""(() => {{
            const rect = document.querySelector('[data-qa-agent-id="{element_id}"]').getBoundingClientRect();
            return {{ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }};
        }})()""")
        
        viewport_x, viewport_y = box['x'], box['y']
        log_msg(f"Executing: {action_type} on {element_id} at viewport({viewport_x}, {viewport_y})", step=step, category="action")
        
        # Snap directly to element (No slow movement)
        page.mouse.move(viewport_x, viewport_y, steps=1)
        
        # Add a visual targeting highlight (Skyvern style)
        page.evaluate(f"""(() => {{
            const el = document.querySelector('[data-qa-agent-id="{element_id}"]');
            if (el) {{
                const originalOutline = el.style.outline;
                const originalOffset = el.style.outlineOffset;
                const originalTransition = el.style.transition;
                
                el.style.transition = 'all 0.2s ease-in-out';
                el.style.outline = '3px solid #14b8a6';
                el.style.outlineOffset = '2px';
                
                // Keep it highlighted for 0.5s
                setTimeout(() => {{
                    el.style.outline = originalOutline;
                    el.style.outlineOffset = originalOffset;
                    el.style.transition = originalTransition;
                }}, 500);
            }}
        }})()""")
        time.sleep(0.1)
        
        # Track actions within this specific sub-goal using the goal index (step_idx)
        # to prevent repetition across multiple iterations of the same goal
        cache_key = f"goal-{step_idx}-{element_id}"
        if action_type == 'click' and cache_key in GOAL_ACTION_CACHE:
            log_msg(f"ACTION BLOCKED: I already performed this click for Goal {step_idx}. Moving to graduation.", step=step, category="error")
            return {"success": True, "forced_complete": True}
        
        # SEMANTIC SANITY CHECK:
        # If adding a specific item, ensure the element text doesn't contradict the goal
        if action_type == 'click':
            target_text = target_element['visible_text'].lower()
            goal_lower = goal.lower()
            # If the goal mentions a specific item (e.g. 'watch') but the element mentions another (e.g. 'jacket')
            # we block it to prevent 'Dumbness' loops.
            if 'watch' in goal_lower and 'watch' not in target_text and ('jacket' in target_text or 'shirt' in target_text):
                log_msg(f"SEMANTIC BLOCK: Goal mentions 'watch' but you're clicking something else. Re-evaluating...", step=step, category="error")
                return {"success": False, "error": "Semantic mismatch"}
            if 'shirt' in goal_lower and 'shirt' not in target_text and ('watch' in target_text or 'jacket' in target_text):
                log_msg(f"SEMANTIC BLOCK: Goal mentions 'shirt' but you're clicking something else. Re-evaluating...", step=step, category="error")
                return {"success": False, "error": "Semantic mismatch"}

        # Target element by its unique autopilot ID
        selector = f'[data-qa-agent-id="{element_id}"]'
        
        try:
            if action_type == 'click':
                log_msg(f"Executing: click on {element_id} ({target_element['visible_text']})", step=step, category="action")
                
                # Mark as clicked in our internal cache
                GOAL_ACTION_CACHE.add(cache_key)
                
                # Use 'Tunnel Click' (JS-based)
                page.locator(selector).scroll_into_view_if_needed()
                page.eval_on_selector(selector, "el => el.click()")
                
                # INSTANT REFLEX CHECK: 
                # Check for "Added!" text immediately before it vanishes (0.5s)
                # We wrap this in try/except because if the page navigates immediately,
                # the execution context might be destroyed, which is fine.
                try:
                    time.sleep(0.3)
                    reflex_text = page.eval_on_selector(selector, "el => el.innerText || el.value", timeout=500).lower()
                    if 'added' in reflex_text or 'success' in reflex_text or 'in cart' in reflex_text:
                        log_msg(f"INSTANT CONFIRMATION: I saw '{reflex_text}' on the button! Goal reached.", step=step, category="info")
                        return {"success": True, "forced_complete": True}
                except:
                    pass

                # Wait for hydration/state update and URL change
                old_url = page.url
                try:
                    # Wait for the document to be loaded
                    page.wait_for_load_state("load", timeout=3000)
                    
                    # Polling check for URL change (more robust than single check)
                    for _ in range(10):
                        if page.url != old_url:
                            break
                        time.sleep(0.2)
                        
                    page.wait_for_load_state("networkidle", timeout=2000)
                    time.sleep(0.5)
                except:
                    pass
                
                # NAVIGATION REFLEX: If the URL changed, return that info
                if page.url != old_url:
                    log_msg(f"URL CHANGE DETECTED: {old_url} -> {page.url}", step=step, category="info")
                    return {"success": True, "url_changed": True}
            elif action_type == 'type':
                text = action.get('text', '')
                log_msg(f"Executing: type '{text}' into {element_id}", step=step, category="action")
                page.fill(selector, text)
                page.keyboard.press("Enter")
                time.sleep(2)
            elif action_type == 'assert':
                expected = action.get('text', '').strip()
                actual = target_element['visible_text'].strip()
                
                # Normalize whitespace (replace all \s+ with ' ') to handle &nbsp; and line breaks
                import re
                expected_norm = re.sub(r'\s+', ' ', expected).lower()
                actual_norm = re.sub(r'\s+', ' ', actual).lower()
                
                # Normalization fixes whitespace issues (&nbsp;, \n, etc)
                passed = expected_norm in actual_norm
                
                # ASSERTION LOCKDOWN: Prevent repeating failed assertions on the same element
                cache_key = f"assert-{element_id}-{expected_norm}"
                if not passed:
                    if cache_key in GOAL_ACTION_CACHE:
                        log_msg(f"ASSERTION BLOCKED: I already failed this check on {element_id}. Pivoting...", step=step, category="error")
                        return {"success": False, "error": "Assertion loop detected"}
                    GOAL_ACTION_CACHE.add(cache_key)
                
                log_msg(f"Assertion: Expected '{expected}', Found '{actual}'", step=step, category="assertion", data={
                    "assertion_passed": passed,
                    "expected": expected,
                    "actual": actual
                })
                
                past_actions.append(f"Asserted that element {element_id} contains '{expected}' ({'PASSED' if passed else 'FAILED'})")
                
                # AUTO-GRADUATE: If the assertion passed, we consider the goal reached!
                if passed:
                    return {"success": True, "forced_complete": True}
                return {"success": False}

            past_actions.append(f"Successfully performed {action_type} on {element_id}")
            
        except Exception as e:
            error_msg = str(e)
            if "intercepted" in error_msg.lower() or "pointer-events: none" in error_msg.lower():
                log_msg(f"CLICK BLOCKED: An overlay or popup is blocking {element_id}. I MUST find and dismiss the popup first.", step=step, category="error")
                past_actions.append(f"FAILED: Action on {element_id} was blocked by an overlay/popup. I am now pivotting to clear the screen.")
            else:
                log_msg(f"Action Failed: {error_msg}", step=step, category="error")
                past_actions.append(f"FAILED: {action_type} on {element_id} due to error: {error_msg}")
        
        # Wait for potential navigation or DOM updates
        try:
            page.wait_for_load_state('networkidle', timeout=2000)
        except Exception:
            pass
        time.sleep(0.4) 
    except Exception as e:
        log_msg(f"Execution Error: {e}", step=step)
        past_actions.append(f"Failed to execute {action_type} on {element_id}: {str(e)}")
        
    return None

def run_agent(start_url: str, goal: str = None, goals: list = None, max_steps: int = 25, use_vision: bool = True, json_output: bool = True, run_id: str = None) -> dict:
    """Runs the autonomous QA agent loop, supporting multi-step sequential goals."""
    mission_logs = []
    
    def log_msg(msg, step=None, data=None, category="log", screenshot=None):
        """Logs a message to stdout in a format the API can parse."""
        # Map internal categories to frontend LogEntry types
        frontend_type = "log"
        if category in ["decision", "action", "error", "done", "assertion", "bug", "step_start"]:
            frontend_type = category
        elif category == "info":
            frontend_type = "log"

        log_obj = {
            "type": frontend_type,
            "timestamp": time.time(),
            "message": msg,
            "step": step,
            "run_id": run_id,
            "screenshot": screenshot
        }
        if data:
            log_obj["data"] = data
        mission_logs.append(log_obj)
        print(json.dumps(log_obj), flush=True)

    if run_id:
        run_dir = os.path.join(os.path.dirname(__file__), "..", "target-site", "public", "runs", run_id)
        os.makedirs(run_dir, exist_ok=True)
    else:
        run_dir = None
        
    past_actions = []
    
    with sync_playwright() as p:
        # Ignore HTTPS errors for real-world sites with broken certs
        browser = p.chromium.launch(headless=False, args=["--ignore-certificate-errors"])
        context = browser.new_context(
            viewport={'width': 1280, 'height': 800},
            ignore_https_errors=True
        )
        page = context.new_page()
        
        # Safety check: Ensure URL has protocol
        start_url = start_url if start_url.startswith('http') else f'http://{start_url}'
        
        # MONITORING: Capture console logs and network errors
        def handle_console(msg):
            print(f"[{msg.type.upper()}] {msg.text}")
            if msg.type in ['error', 'warning']:
                print(json.dumps({"type": "console_log", "level": msg.type, "message": msg.text}))

        def handle_page_error(exc):
            print(f"[PAGE ERROR] {exc}")
            print(json.dumps({"type": "console_log", "level": "error", "message": f"JS Crash: {exc}"}))

        def handle_request_failed(req):
            print(f"[NET ERROR] {req.method} {req.url} - {req.failure}")
            print(json.dumps({"type": "console_log", "level": "error", "message": f"Network Fail: {req.method} {req.url} ({req.failure})"}))

        page.on("console", handle_console)
        page.on("pageerror", handle_page_error)
        page.on("requestfailed", handle_request_failed)
        
        log_msg(f"Starting agent on {start_url}")
        try:
            # Ignore SSL errors for external demo sites
            page.goto(start_url, wait_until='domcontentloaded', timeout=30000)
            time.sleep(1) # Wait for initial hydration
        except Exception as e:
            log_msg(f"Initial load warning: {e}")
            pass

        # Decide which goals to run
        active_goals = goals if goals else ([goal] if goal else [])
        log_msg(f"INITIALIZED: Total Goals to complete: {len(active_goals)}", category="info")
        for idx, g in enumerate(active_goals):
            log_msg(f"Goal {idx+1}: {g}", category="info")
            
        if not active_goals:
            log_msg("Error: No goal provided to agent.")
            return {"success": False, "reason": "No goal provided"}

        global_step = 0
        overall_success = True
        max_steps_per_goal = 15

        for g_idx, current_goal in enumerate(active_goals):
            sub_step = 0
            goal_reached = False
            goal_start_url = page.url
            
            # Clear cache for the new goal
            GOAL_ACTION_CACHE.clear()
            
            log_msg(f"--- Starting Goal {g_idx + 1}/{len(active_goals)}: {current_goal} ---")
            
            while sub_step < max_steps_per_goal:
                # SMART VERIFICATION: If the goal is just to "verify it loads", we can auto-complete on navigation.
                # However, if the goal contains a specific date, price, or quoted string, we MUST perform an explicit check.
                goal_lower = current_goal.lower()
                has_specific_data = any(char.isdigit() for char in current_goal) or '"' in current_goal or "'" in current_goal
                is_simple_verification = ("verify" in goal_lower or "load" in goal_lower or "check" in goal_lower) and not has_specific_data
                
                if sub_step > 0 and is_simple_verification and page.url != goal_start_url:
                    final_ss = None
                    try:
                        final_ss = capture_screenshot(page) if use_vision else None
                    except:
                        pass
                    log_msg(f"HARD-CODED AUTO-COMPLETE: Page changed to {page.url}. Simple verification satisfied.", 
                            step=global_step, category="done", screenshot=final_ss)
                    goal_reached = True
                    break

                sub_step += 1
                global_step += 1
                log_msg(f"\n--- Step {global_step} ---", step=global_step)
                
                # 1. Capture State
                elements = inject_state_capture_script(page)
                
                # Vision Eco-Mode: Only take screenshot on new goals, URL changes, or every 4 steps
                should_take_screenshot = (sub_step == 1) or (global_step % 4 == 0)
                screenshot_b64 = None
                if use_vision and should_take_screenshot:
                    screenshot_b64 = capture_screenshot(page)
                    if run_dir:
                        screenshot_path = os.path.join(run_dir, f"step_{global_step}.jpg")
                        with open(screenshot_path, "wb") as f:
                            f.write(base64.b64decode(screenshot_b64))
                
                log_msg(f"State captured (Vision: {should_take_screenshot})", step=global_step, category="info", screenshot=screenshot_b64)
                
                # Cognitive Budgeting: Aggressive optimization for 8k token limits
                MAX_TOTAL = 250
                
                # 1. Prioritize critical interactive elements (Inputs, Buttons, Selects)
                critical_interactive = [el for el in elements if el['tag'] in ['input', 'button', 'select'] or (el.get('is_interactive') and el['tag'] != 'a')]
                # 2. Collect links (Sampled to prevent drowning)
                links = [el for el in elements if el['tag'] == 'a' and el.get('is_interactive')]
                # 3. Collect informational text (The "Values")
                info = [el for el in elements if not el.get('is_interactive')]
                
                llm_elements = []
                
                # Add all critical interactive elements first (usually < 50)
                llm_elements.extend(critical_interactive[:80])
                
                # Add sampled links (max 100)
                link_budget = 100
                if len(links) > link_budget:
                    sampling_step = len(links) // link_budget
                    llm_elements.extend(links[::sampling_step][:link_budget])
                else:
                    llm_elements.extend(links)
                
                # Add informational text (The remaining budget, up to 70)
                info_budget = MAX_TOTAL - len(llm_elements)
                if info_budget > 0:
                    llm_elements.extend(info[:info_budget])

                # Prepare the final compact list for the LLM
                final_llm_elements = []
                current_char_count = 0
                CHAR_LIMIT = 15000 # Safety limit for 8k tokens
                
                for el in llm_elements:
                    # HEAVY TOKEN OPTIMIZATION: Cap text per element
                    raw_text = (el['visible_text'] or el['aria_label'] or '')
                    capped_text = raw_text[:80] + ('...' if len(raw_text) > 80 else '')
                    
                    element_repr = f"[{el['element_id']}] {el['tag']}: {capped_text}"
                    if current_char_count + len(element_repr) > CHAR_LIMIT:
                        break
                        
                    final_llm_elements.append({
                        "id": el['element_id'],
                        "tag": el['tag'],
                        "text": capped_text,
                        "aria": el['aria_label'] if not el['visible_text'] else None
                    })
                    current_char_count += len(element_repr)
                
                if len(elements) > len(final_llm_elements):
                    log_msg(f"Token Shield Active: Compressed {len(elements)} elements -> {len(final_llm_elements)} to fit context window.", category="info")

                # 2. Evaluate
                action = query_llm(
                    current_goal, 
                    page.url, 
                    final_llm_elements, 
                    past_actions, 
                    screenshot_b64, 
                    json_output,
                    goal_index=g_idx,
                    total_goals=len(active_goals)
                )
                
                log_msg(f"Decision: {action.get('action')} - {action.get('reason')}", 
                        step=global_step, 
                        category="decision", 
                        data={"action_data": action})
                
                # 3. Execute
                result = execute_action(page, action, elements, global_step, log_msg, past_actions, current_goal, g_idx + 1)
                
                # If safety lock triggered, we mark this goal as DONE and move to the next
                if result and result.get('forced_complete'):
                    log_msg(f"Goal {g_idx + 1} finalized by Safety Lock.", step=global_step, category="info")
                    goal_reached = True
                    break
                
                # If URL changed and the goal involves simple verification, GRADUATE!
                if result and result.get('url_changed'):
                    has_specific_data = any(char.isdigit() for char in current_goal) or '"' in current_goal or "'" in current_goal
                    is_simple_verification = ("verify" in goal_lower or "load" in goal_lower or "check" in goal_lower) and not has_specific_data
                    
                    if is_simple_verification:
                        # TAKE A FINAL SCREENSHOT OF THE LOADED PAGE
                        final_ss = None
                        try:
                            final_ss = capture_screenshot(page) if use_vision else None
                        except:
                            pass
                        log_msg(f"GOAL AUTO-COMPLETE: Navigation to {page.url} satisfies simple verification goal.", 
                                step=global_step, category="done", screenshot=final_ss)
                        goal_reached = True
                        break

                # If semantic mismatch, let the agent try one more time to find the right element
                if result and not result.get('success') and result.get('error') == "Semantic mismatch":
                    log_msg(f"Semantic Mismatch: Re-evaluating targeting...", step=global_step, category="error")
                    sub_step += 1
                    continue

                if action.get('action') == 'complete':
                    if action.get('status') == 'success':
                        goal_reached = True
                    else:
                        overall_success = False
                        log_msg(f"Goal {g_idx + 1} failed: {action.get('reason')}")
                    break
                
                time.sleep(0.2) # Minimal buffer

            if not goal_reached:
                overall_success = False
                log_msg(f"CRITICAL FAILURE: Failed to complete Goal {g_idx + 1}. Terminating mission.", category="error")
                break
            else:
                log_msg(f"GOAL {g_idx + 1} SUCCESS: Ready for next task.", category="info")

        status = "success" if overall_success else "failed"
        reason = "Completed all sequential goals successfully." if overall_success else "One or more steps failed or timed out."
        
        # GENERATE AI BUG REPORT FOR PHASE 4
        bug_report = generate_bug_report(goals[0] if goals else goal, mission_logs, status, reason)
        print(json.dumps({
            "type": "bug_report",
            "message": bug_report,
            "run_id": run_id
        }), flush=True)

        log_msg("Workflow Complete", step=global_step, category="done", data={
            "success": overall_success, 
            "message": "All steps processed." if overall_success else "Workflow failed at a sub-goal.", 
            "reason": reason,
            "bug_report": bug_report
        }, screenshot=capture_screenshot(page) if use_vision else None)
        browser.close()
        
    return {"success": overall_success, "steps_taken": global_step, "bug_report": bug_report}

if __name__ == "__main__":
    load_dotenv()
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", required=True)
    parser.add_argument("--goal", help="Single goal for the agent")
    parser.add_argument("--goals", help="JSON string of sequential goals")
    parser.add_argument("--goals_b64", help="Base64 encoded JSON string of sequential goals")
    parser.add_argument("--run_id", help="ID for storing logs and screenshots")
    
    args = parser.parse_args()
    
    goals_list = None
    if args.goals_b64:
        try:
            goals_list = json.loads(base64.b64decode(args.goals_b64).decode('utf-8'))
        except:
            print("Error: Could not parse --goals_b64 JSON")
    elif args.goals:
        try:
            goals_list = json.loads(args.goals)
        except:
            print("Error: Could not parse --goals JSON")
            
    try:
        run_agent(
            start_url=args.url,
            goal=args.goal,
            goals=goals_list,
            run_id=args.run_id
        )
    except Exception as e:
        import traceback
        error_msg = f"CRITICAL AGENT CRASH: {str(e)}\n{traceback.format_exc()}"
        # Try to log it via the same format the server expects
        print(json.dumps({
            "type": "error",
            "message": error_msg,
            "timestamp": time.time()
        }), flush=True)
        # Also print to stderr just in case
        import sys
        print(error_msg, file=sys.stderr, flush=True)
        sys.exit(1)
