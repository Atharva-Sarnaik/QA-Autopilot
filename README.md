# QA Autopilot

**QA Autopilot** is an autonomous, LLM-driven browser testing tool. Unlike traditional testing frameworks (like Cypress or Selenium) that require rigid scripts, QA Autopilot accepts natural language goals (e.g., "Find the first article link and click it to verify it loads") and uses AI to autonomously navigate, interact, and assert conditions on web pages.

---

## 🚀 Features

- **Autonomous Navigation**: Executes tasks based on natural language commands.
- **Smart Reflexes**: Includes "Navigation Reflexes" and "Semantic Blocks" to detect URL changes and prevent infinite clicking loops.
- **Aggressive Success Detection**: Automatically completes tasks like "verify" or "load" upon detecting a successful URL change, preventing LLM hallucinations.
- **Real-Time Dashboard**: Monitor missions in real-time with Server-Sent Events (SSE).
- **History & Auditing**: Persists all runs, logs, and bug reports for historical auditing.
- **Crash-Proof Design**: Robust global exception handling and UTF-8 encoding fixes ensure stable agent loops.

---

## 🏗️ Architecture & Tech Stack

QA Autopilot consists of three main components:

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
  - Persists all Runs, Logs, and Bug Reports to the database.

### 3. Core Agent Engine
- **Framework**: Python 3.12, Playwright, OpenAI/Groq SDKs.
- **Location**: `qa-agent/` (specifically `agent.py`).
- **Key Features**:
  - **State Extraction**: Injects JavaScript to extract a semantic, coordinate-mapped DOM state (ignoring invisible or irrelevant elements).
  - **LLM Decision Loop**: Uses Groq (Llama-3) or OpenAI to analyze the DOM state, current URL, and past actions to decide the next interaction.

---

## ⚙️ Prerequisites

- **Node.js** (v18+ recommended)
- **Python** (v3.12 recommended)
- **PostgreSQL** database (e.g., Supabase)

## 🛠️ Installation & Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/qa-autopilot.git
   cd qa-autopilot
   ```

2. **Set up the Core Agent Engine (Python)**
   ```bash
   cd qa-agent
   python -m venv venv
   source venv/bin/activate  # On Windows use `venv\Scripts\activate`
   pip install -r requirements.txt
   playwright install
   cd ..
   ```

3. **Set up the Frontend/Backend (Next.js)**
   ```bash
   cd target-site
   npm install
   ```

## 🔐 Environment Variables

You will need to set up environment variables in both the `target-site` and `qa-agent` directories. Create `.env` files in both directories based on their respective `.env.example` files (if available).

Required keys:
- `DATABASE_URL` / `DIRECT_URL`: Your Supabase Postgres connection string.
- `OPENAI_API_KEY`: For Fallback LLM & Vision tasks.
- `GROQ_API_KEY`: For the primary fast LLM (Llama-3).
- `GEMINI_API_KEY`: (Optional) fallback LLM.

## 🚀 Usage

1. **Start the Next.js development server:**
   ```bash
   cd target-site
   npm run dev
   ```

2. Open [http://localhost:3000](http://localhost:3000) in your browser.
3. Input your target URL and natural language goal to start an autonomous QA mission!

---

## 🗺️ Roadmap & Future Upgrades

- [ ] **Session Memory**: Save browser cookies/state so the agent doesn't have to login on every test run.
- [ ] **Visual Regression Testing (VRT)**: Compare baseline screenshots to detect CSS/layout shifts.
- [ ] **CI/CD Webhooks**: Create an endpoint to trigger QA Autopilot automatically on GitHub PRs.
- [ ] **Multi-Agent Swarm**: Deploy multiple agents simultaneously to test different user flows concurrently.

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

[Add License Information Here]
