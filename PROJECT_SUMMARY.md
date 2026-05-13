# QA Autopilot - Project Summary

This document serves as a comprehensive overview of the QA Autopilot project, its architecture, recent fixes, and current state. Use this as context when starting a new chat session.

## 🚀 Project Overview
**QA Autopilot** is an autonomous, LLM-driven browser testing tool. Unlike traditional testing frameworks (like Cypress or Selenium) that require rigid scripts, QA Autopilot accepts natural language goals (e.g., "Find the first article link and click it to verify it loads") and uses AI to autonomously navigate, interact, and assert conditions on web pages.

## 🏗️ Architecture & Tech Stack

### 1. Frontend (Dashboard)
- **Framework**: Next.js 16 (App Router), React, Tailwind CSS.
- **Location**: `target-site/`
- **Key Features**: 
  - Real-time mission dashboard using Server-Sent Events (SSE).
  - Mission history, detailed log viewing, and PDF report generation.
  - Toast notifications for error handling and mission status updates.

### 2. Backend & Database
- **Framework**: Next.js Route Handlers (`target-site/src/app/api/autopilot/route.ts`).
- **Database**: PostgreSQL hosted on Supabase, managed via **Prisma ORM**.
- **Key Features**: 
  - Spawns and manages the Python agent process.
  - Pipes real-time logs from Python to the Frontend via SSE.
  - Persists all Runs, Logs, and Bug Reports to the database for historical auditing.

### 3. Core Agent Engine
- **Framework**: Python 3.12, Playwright, OpenAI/Groq SDKs.
- **Location**: `qa-agent/` (specifically `agent.py`).
- **Key Features**:
  - **State Extraction**: Injects JavaScript to extract a semantic, coordinate-mapped DOM state (ignoring invisible or irrelevant elements).
  - **LLM Decision Loop**: Uses Groq (Llama-3) or OpenAI to analyze the DOM state, current URL, and past actions to decide the next interaction.
  - **Smart Reflexes**: Includes "Navigation Reflexes" and "Semantic Blocks" to detect URL changes and prevent infinite clicking loops.

## 🛠️ Current State & Recent Hardening

The system is currently highly stable. Recent critical fixes include:

1. **Crash-Proof Agent Loop**:
   - Fixed `UnicodeEncodeError` crashes on Windows by forcing UTF-8 encoding for stdout/stderr in `agent.py`.
   - Added global exception handlers to catch and persist Python tracebacks directly into the database.
2. **Aggressive Success Detection**:
   - Implemented a **Hard-Coded Auto-Complete** mechanism. If a goal is to "verify" or "load", the agent automatically completes the mission the moment it detects a successful URL change, preventing the LLM from hallucinating extra clicks on the destination page.
3. **SSE & UI Stability**:
   - Safely decoupled JSON parsing from SSE stream processing in the frontend, preventing malformed data from crashing the React tree.
   - Integrated `react-hot-toast` for graceful UI error handling.

## ⚙️ Environment Variables Required
To run the project, the following `.env` keys are essential across the `target-site` and `qa-agent`:
- `DATABASE_URL` / `DIRECT_URL` (Supabase Postgres)
- `OPENAI_API_KEY` (Fallback LLM & Vision tasks)
- `GROQ_API_KEY` (Primary fast LLM)
- `GEMINI_API_KEY` (Optional fallback)

## 🗺️ Roadmap & Future Upgrades
When continuing development, consider implementing:
1. **Session Memory**: Save browser cookies/state so the agent doesn't have to login on every test run.
2. **Visual Regression Testing (VRT)**: Compare baseline screenshots to detect CSS/layout shifts.
3. **CI/CD Webhooks**: Create an endpoint to trigger QA Autopilot automatically on GitHub PRs.
4. **Multi-Agent Swarm**: Deploy multiple agents simultaneously to test different user flows concurrently.

---
*Generated for context retention across AI sessions.*
