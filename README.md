# CPT Compass AI

CPT Compass AI is an agentic AI internship-readiness app for students applying to software engineering, machine learning, data science, and analytics internships. It analyzes a candidate profile against a target job description and returns role-fit scores, resume strategy, CPT/OPT screening notes, interview talking points, and a focused technical prep plan.

I built this project to make internship applications less generic: instead of asking a chatbot for broad advice, the app decomposes the workflow into specialized agents with a shared scoring rubric.

## Features

- Multi-agent analysis for resume positioning, role matching, CPT/OPT screening, and interview prep
- Gemini-powered semantic scoring for ML, SWE, data, AI, and CPT fit
- Structured JSON output rendered into recruiter-friendly sections
- Server-side API key handling so provider keys are never exposed in the browser
- Sample mode for previewing the UI without making an AI request
- Optional OpenAI fallback provider

## Agent Workflow

The backend prompt coordinates four agents:

- **Resume Strategist**: recommends how to position the candidate across SWE, ML, and data roles.
- **Role Match Analyst**: evaluates semantic fit between the candidate evidence and the job description.
- **CPT Risk Scout**: flags CPT/OPT/work-authorization wording to review before applying. This is not legal advice.
- **Interview Coach**: turns the strongest project into a technical interview story and prep checklist.

Scores are based on role requirements, candidate evidence, project relevance, missing gaps, and application constraints rather than manual keyword counting.

## Tech Stack

- JavaScript, HTML, CSS
- Node.js local server
- Vercel-compatible `/api/analyze` route
- Gemini Generate Content API
- Optional OpenAI Responses API fallback
- Environment-based secret management with `.env`

## Local Setup

Create a local environment file:

```bash
cp .env.example .env
```

Add your Gemini API key to `.env`:

```bash
GEMINI_API_KEY="your_gemini_api_key_here"
GEMINI_MODEL="gemini-3.5-flash-lite"
```

Run the app:

```bash
npm run dev
```

Open:

```text
http://localhost:4173
```

## Environment Variables

Required:

```bash
GEMINI_API_KEY="your_gemini_api_key_here"
```

Optional:

```bash
GEMINI_MODEL="gemini-3.5-flash-lite"
OPENAI_API_KEY="your_openai_api_key_here"
OPENAI_MODEL="gpt-5"
```

Never commit `.env`. The repository includes `.gitignore` and `.env.example` for safe local setup.

## How To Use

1. Enter a candidate profile with degree, skills, and target internship direction.
2. Select a target role.
3. Paste a real internship job description.
4. List relevant projects.
5. Add constraints such as F-1/CPT considerations.
6. Click **Run Gemini Scoring**.

The app returns role-fit scores, scoring basis, agent recommendations, resume bullets, project-story talking points, technical prep tasks, and application notes.

## Deploy

The project can be deployed to Vercel as a static app with a serverless API route.

Set these environment variables in the deployment dashboard:

- `GEMINI_API_KEY`
- `GEMINI_MODEL` optional, defaults to `gemini-3.5-flash-lite`
- `OPENAI_API_KEY` optional fallback
- `OPENAI_MODEL` optional fallback, defaults to `gpt-5`

