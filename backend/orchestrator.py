from agents import advocate, devil, judge


class DebateOrchestrator:
    def __init__(self):
        self.history = []

    def run_debate(self, topic: str) -> dict:
        for_response = advocate.respond(topic, self.history)
        self.history.append({"role": "advocate", "content": str(for_response)})

        against_response = devil.respond(topic, self.history)
        self.history.append({"role": "devil", "content": str(against_response)})

        verdict = judge.respond(topic, self.history)

        return {
            "topic": topic,
            "for_side": for_response,
            "against_side": against_response,
            "verdict": verdict
        }

    def user_challenge(self, topic: str, user_arg: str, side: str) -> dict:
        self.history.append({"role": "user", "content": user_arg})

        agent = advocate if side == "for" else devil
        rebuttal = agent.respond(topic, self.history)
        self.history.append({"role": side, "content": str(rebuttal)})

        return rebuttal