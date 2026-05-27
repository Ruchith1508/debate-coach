from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from orchestrator import DebateOrchestrator

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"]
)

sessions = {}


class DebateRequest(BaseModel):
    topic: str
    session_id: str


class ChallengeRequest(BaseModel):
    topic: str
    session_id: str
    user_argument: str
    challenge_side: str


@app.post("/debate/start")
def start_debate(req: DebateRequest):
    orchestrator = DebateOrchestrator()
    sessions[req.session_id] = orchestrator
    result = orchestrator.run_debate(req.topic)
    return result


@app.post("/debate/challenge")
def challenge_agent(req: ChallengeRequest):
    orchestrator = sessions.get(req.session_id)
    if not orchestrator:
        return {"error": "Session not found"}
    rebuttal = orchestrator.user_challenge(
        req.topic, req.user_argument, req.challenge_side
    )
    return rebuttal


@app.get("/")
def health():
    return {"status": "Debate Coach API is live"}