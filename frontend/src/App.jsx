import { useState } from "react";
import { v4 as uuidv4 } from "uuid";

const SESSION_ID = uuidv4();

export default function App() {
  const [topic, setTopic] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [challenge, setChallenge] = useState("");
  const [rebuttal, setRebuttal] = useState(null);

  async function startDebate() {
    if (!topic) return;
    setLoading(true);
    setResult(null);
    setRebuttal(null);
    const res = await fetch("http://127.0.0.1:8000/debate/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic, session_id: SESSION_ID }),
    });
    const data = await res.json();
    setResult(data);
    setLoading(false);
  }

  async function submitChallenge(side) {
    if (!challenge) return;
    const res = await fetch("http://127.0.0.1:8000/debate/challenge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        topic,
        session_id: SESSION_ID,
        user_argument: challenge,
        challenge_side: side,
      }),
    });
    const data = await res.json();
    setRebuttal({ side, data });
    setChallenge("");
  }

  return (
    <div style={{ maxWidth: 860, margin: "0 auto", padding: 32, fontFamily: "sans-serif" }}>
      <h1 style={{ fontSize: 28, marginBottom: 4 }}>AI Debate Coach</h1>
      <p style={{ color: "#666", marginBottom: 24 }}>Enter a topic and watch two AI agents argue it out</p>

      <div style={{ display: "flex", gap: 10, marginBottom: 32 }}>
        <input
          placeholder="e.g. Social media does more harm than good"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && startDebate()}
          style={{ flex: 1, padding: "10px 14px", borderRadius: 8, border: "1px solid #ddd", fontSize: 15 }}
        />
        <button
          onClick={startDebate}
          disabled={loading}
          style={{ padding: "10px 22px", borderRadius: 8, background: "#4f46e5", color: "#fff", border: "none", fontWeight: 600, cursor: "pointer", fontSize: 15 }}
        >
          {loading ? "Debating..." : "Start Debate"}
        </button>
      </div>

      {loading && (
        <div style={{ textAlign: "center", color: "#888", fontSize: 15, marginBottom: 24 }}>
          Agents are arguing... this takes about 10 seconds
        </div>
      )}

      {result && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
            {/* FOR side */}
            <div style={{ background: "#e1f5ee", borderRadius: 12, padding: 20 }}>
              <h3 style={{ color: "#0f6e56", marginTop: 0 }}>FOR</h3>
              {result.for_side.arguments.map((a, i) => (
                <p key={i} style={{ fontSize: 14, lineHeight: 1.6 }}>{a}</p>
              ))}
              <p style={{ fontStyle: "italic", fontSize: 13, color: "#0f6e56" }}>{result.for_side.summary}</p>
            </div>

            {/* AGAINST side */}
            <div style={{ background: "#faece7", borderRadius: 12, padding: 20 }}>
              <h3 style={{ color: "#993c1d", marginTop: 0 }}>AGAINST</h3>
              {result.against_side.arguments.map((a, i) => (
                <p key={i} style={{ fontSize: 14, lineHeight: 1.6 }}>{a}</p>
              ))}
              <p style={{ fontStyle: "italic", fontSize: 13, color: "#993c1d" }}>{result.against_side.summary}</p>
            </div>
          </div>

          {/* Judge verdict */}
          <div style={{ background: "#faeeda", borderRadius: 12, padding: 20, marginBottom: 24 }}>
            <h3 style={{ marginTop: 0 }}>Judge's Verdict — Winner: {result.verdict.winner.toUpperCase()}</h3>
            <p style={{ fontSize: 14, lineHeight: 1.6 }}>{result.verdict.reasoning}</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 12 }}>
              <div style={{ background: "#fff8ee", borderRadius: 8, padding: 12 }}>
                <p style={{ fontWeight: 600, marginTop: 0, fontSize: 13 }}>FOR scores</p>
                <p style={{ fontSize: 13, margin: 0 }}>Logic: {result.verdict.for_scores.logic} | Evidence: {result.verdict.for_scores.evidence} | Clarity: {result.verdict.for_scores.clarity}</p>
              </div>
              <div style={{ background: "#fff8ee", borderRadius: 8, padding: 12 }}>
                <p style={{ fontWeight: 600, marginTop: 0, fontSize: 13 }}>AGAINST scores</p>
                <p style={{ fontSize: 13, margin: 0 }}>Logic: {result.verdict.against_scores.logic} | Evidence: {result.verdict.against_scores.evidence} | Clarity: {result.verdict.against_scores.clarity}</p>
              </div>
            </div>
          </div>

          {/* User challenge */}
          <div style={{ background: "#f5f5f5", borderRadius: 12, padding: 20 }}>
            <h3 style={{ marginTop: 0 }}>Challenge an agent yourself</h3>
            <textarea
              placeholder="Type your own argument here..."
              value={challenge}
              onChange={(e) => setChallenge(e.target.value)}
              rows={3}
              style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #ddd", fontSize: 14, boxSizing: "border-box" }}
            />
            <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
              <button
                onClick={() => submitChallenge("for")}
                style={{ padding: "8px 16px", borderRadius: 8, background: "#0f6e56", color: "#fff", border: "none", cursor: "pointer", fontWeight: 600 }}
              >
                Challenge FOR agent
              </button>
              <button
                onClick={() => submitChallenge("against")}
                style={{ padding: "8px 16px", borderRadius: 8, background: "#993c1d", color: "#fff", border: "none", cursor: "pointer", fontWeight: 600 }}
              >
                Challenge AGAINST agent
              </button>
            </div>
          </div>

          {rebuttal && (
            <div style={{ background: "#eeedfe", borderRadius: 12, padding: 20, marginTop: 16 }}>
              <h3 style={{ marginTop: 0, color: "#3c3489" }}>Agent rebuttal ({rebuttal.side.toUpperCase()})</h3>
              {rebuttal.data.arguments.map((a, i) => (
                <p key={i} style={{ fontSize: 14, lineHeight: 1.6 }}>{a}</p>
              ))}
              <p style={{ fontStyle: "italic", fontSize: 13, color: "#534ab7" }}>{rebuttal.data.summary}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}