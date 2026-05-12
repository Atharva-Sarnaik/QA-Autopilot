import sys
import argparse
from agent import run_agent

def main():
    parser = argparse.ArgumentParser(description="Zero-Script QA Autopilot - Test any live website!")
    parser.add_argument("--url", type=str, required=True, help="The target URL to test (e.g., https://en.wikipedia.org)")
    parser.add_argument("--goal", type=str, required=True, help="The natural language goal for the agent (e.g., 'Search for Artificial Intelligence')")
    parser.add_argument("--steps", type=int, default=15, help="Maximum number of steps the agent can take")
    parser.add_argument("--json", action="store_true", help="Output results strictly as JSON lines for programmatic consumption")
    parser.add_argument("--run-dir", type=str, default=None, help="Directory to save screenshots and artifacts")
    
    args = parser.parse_args()

    if not args.json:
        print("==============================================")
        print("STARTING ZERO-SCRIPT QA AUTOPILOT (LIVE MODE)")
        print("==============================================\n")
        print(f"Target URL: {args.url}")
        print(f"Goal: {args.goal}")
        print(f"Max Steps: {args.steps}\n")
        print("Launching agent...")
    
    import json
    
    try:
        result = run_agent(
            start_url=args.url, 
            goal=args.goal, 
            max_steps=args.steps,
            json_output=args.json,
            run_dir=args.run_dir
        )
        
        if not args.json:
            print("\n================================")
            print(f"Result: {'PASSED' if result['success'] else 'FAILED'}")
            print(f"Steps Taken: {result['steps_taken']}")
            print(f"Final Reason: {result['reason']}")
            print(f"Final URL: {result['final_url']}")
            print("================================")
        else:
            print(json.dumps({"type": "final_result", "data": result}), flush=True)
            
    except Exception as e:
        if args.json:
            print(json.dumps({"type": "error", "message": str(e)}), flush=True)
        else:
            raise e
    
    if result['success']:
        sys.exit(0)
    else:
        sys.exit(1)

if __name__ == "__main__":
    main()
