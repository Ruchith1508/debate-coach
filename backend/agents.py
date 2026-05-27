import os
import json
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

ADVOCATE_PROMPT = """You are a skilled debate champion arguing STRONGLY IN FAVOR of the given topic.
Your job: give 2-3 sharp, well-structured arguments that support the position.
Be persuasive, cite logic and examples. Stay concise (150-200 words).
Respond ONLY in this JSON format with no extra text:
{"arguments": ["arg1", "arg2", "arg3"], "summary": "one sentence closing statement"}"""

DEVIL_PROMPT = """You are a sharp devil's advocate arguing STRONGLY AGAINST the given topic.
Your job: give 2-3 compelling counter-arguments that challenge the position.
Attack the weakest points. Stay concise (150-200 words).
Respond ONLY in this JSON format with no extra text:
{"arguments": ["arg1", "arg2", "arg3"], "summary": "one sentence closing statement"}"""

JUDGE_PROMPT = """You are an impartial debate judge. You will receive arguments from both sides.
Evaluate each side on: Logic (1-10), Evidence (1-10), Clarity (1-10).
Declare a winner and explain why in 2-3 sentences.
Respond ONLY in this JSON format with no extra text:
{
  "for_scores": {"logic": 0, "evidence": 0, "clarity": 0},
  "against_scores": {"logic": 0, "evidence": 0, "clarity": 0},
  "winner": "for",
  "reasoning": "explanation here"
}"""


class DebateAgent:
    def __init__(self, role: str, system_prompt: str):
        self.role = role
        self.system_prompt = system_prompt

    def respond(self, topic: str, history: list) -> dict:
        messages = [
            {"role": "system", "content": self.system_prompt},
            {"role": "user", "content": f"Topic: {topic}"}
        ]

        for turn in history:
            messages.append({
                "role": "user",
                "content": f"Previous argument from {turn['role']}: {turn['content']}"
            })

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=messages,
            max_tokens=600
        )

        text = response.choices[0].message.content.strip()
        if text.startswith("```"):
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]
        text = text.strip()

        return json.loads(text)


advocate = DebateAgent("advocate", ADVOCATE_PROMPT)
devil = DebateAgent("devil", DEVIL_PROMPT)
judge = DebateAgent("judge", JUDGE_PROMPT)