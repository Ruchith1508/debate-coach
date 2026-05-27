# AI Debate Coach 

A full-stack multi-agent AI system where three LLM agents debate any topic — one argues FOR, one argues AGAINST, and a judge scores both sides and declares a winner. Users can also jump in and challenge either agent live.

---

## Demo

> **Topic:** "Social media does more harm than good"

- **Agent A (Advocate)** builds the strongest case FOR the topic
- **Agent B (Devil's Advocate)** fires back with counter-arguments AGAINST
- **Agent C (Judge)** scores both on Logic, Evidence, and Clarity — then declares a winner
- **You** can challenge either agent with your own argument and get a live rebuttal

---

## What makes this interesting

Most LLM projects send one message and get one reply. This project orchestrates **three agents with distinct roles and personalities**, passing debate history between them so each agent sees what the other said and responds accordingly. That's multi-agent architecture — the same pattern used in production AI systems.

---

## Tech stack

| Layer | Technology |
|---|---|
| LLM | Groq API (LLaMA 3.3 70B) |
| Backend | Python, FastAPI |
| Frontend | React, Vite |
| Agent orchestration | Custom Python orchestrator |
| Output format | Structured JSON parsing |

---

## Architecture

```
User Input (topic)
      │
      ▼
Orchestrator  ──────────────────────────────────┐
      │                                          │
      ▼                                          │
Agent A (Advocate)         Agent B (Devil's Advocate)
argues FOR ──────────────► sees A's args, argues AGAINST
      │                          │
      └──────────┬───────────────┘
                 ▼
         Agent C (Judge)
         scores both sides
         declares winner
                 │
                 ▼
       Structured JSON response
       { arguments, scores, winner }
```

---

## Project structure

```
debate-coach/
├── backend/
│   ├── main.py            # FastAPI routes
│   ├── agents.py          # 3 agent classes with role-based prompts
│   ├── orchestrator.py    # Turn management + debate history
│   └── .env               # API keys (not committed)
├── frontend/
│   └── src/
│       └── App.jsx        # React UI
└── README.md
```

---

## Getting started

### Prerequisites
- Python 3.10+
- Node.js 18+
- Free [Groq API key](https://console.groq.com)

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/debate-coach.git
cd debate-coach
```

### 2. Set up the backend

```bash
cd backend
pip install fastapi uvicorn groq python-dotenv
```

Create a `.env` file:
```
GROQ_API_KEY=your_key_here
```

Start the server:
```bash
uvicorn main:app --reload
```

### 3. Set up the frontend

```bash
cd ../frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## How it works

### Role-based system prompts
Each agent gets a different system prompt that locks it into a role. The Advocate is instructed to always argue FOR, no matter what. The Devil's Advocate always argues AGAINST. The Judge never takes sides.

### Debate history
The orchestrator keeps a running list of every argument made. When Agent B responds, it receives Agent A's arguments as context — so it can directly counter them. The Judge sees everything before scoring.

### Structured JSON output
Every agent is prompted to respond only in JSON. This makes the output reliable and easy to render in the UI without brittle text parsing.

### User challenges
Users can type their own argument and pick which agent to challenge. The agent receives the user's argument in its history and fires back a rebuttal.

---

## API endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/debate/start` | Start a new debate on a topic |
| POST | `/debate/challenge` | Submit a user argument to challenge an agent |
| GET | `/` | Health check |

### Example request

```bash
curl -X POST http://localhost:8000/debate/start \
  -H "Content-Type: application/json" \
  -d '{"topic": "AI will replace programmers", "session_id": "abc123"}'
```

### Example response

```json
{
  "topic": "AI will replace programmers",
  "for_side": {
    "arguments": ["AI can already write production code...", "..."],
    "summary": "AI is on track to automate most coding tasks."
  },
  "against_side": {
    "arguments": ["AI lacks the creativity to architect systems...", "..."],
    "summary": "Programmers who use AI will replace those who don't."
  },
  "verdict": {
    "for_scores": { "logic": 8, "evidence": 7, "clarity": 9 },
    "against_scores": { "logic": 9, "evidence": 8, "clarity": 9 },
    "winner": "against",
    "reasoning": "The against side made a more nuanced case..."
  }
}
```

---

## Future improvements

- [ ] Streaming responses (word-by-word output)
- [ ] Multi-round debates (3 rounds before judgment)
- [ ] Personality sliders (aggressive vs diplomatic agents)
- [ ] Export debate as PDF
- [ ] Web search tool so agents cite real sources

---

## Author

**Ruchith Reddy Parnem**  
Built as a portfolio project to demonstrate multi-agent LLM orchestration.

---

## License

MIT
