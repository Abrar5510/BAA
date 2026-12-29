import express from "express";
import fetch from "node-fetch";
import fs from "fs";

const app = express();
app.use(express.json());

// The frontend is served from another port, so the browser needs CORS headers
app.use((req, res, next) => {
  res.set({
    "Access-Control-Allow-Origin": process.env.FRONTEND_ORIGIN || "http://localhost:5173",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

const CORAL = process.env.CORAL_URL || "http://localhost:5555";

// Load registry.toml (simple parse by lines)
function getAgents() {
  const lines = fs.readFileSync("../registry.toml", "utf8").split("\n");
  return lines
    .filter((l) => /^id\s*=/.test(l))
    .map((l) => l.split("=")[1].trim().replace(/"/g, ""));
}

// Coral Server being unreachable or refusing must not take the process down
async function postToCoral(res, path, body) {
  try {
    const r = await fetch(`${CORAL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!r.ok) throw new Error(`Coral Server answered ${r.status}`);
    res.json(await r.json());
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: "Coral Server did not accept the request. Is it running?" });
  }
}

// List all agents
app.get("/agents", (req, res) => {
  try {
    res.json(getAgents());
  } catch (err) {
    console.error(err);
    res.status(503).json({ error: "registry.toml could not be read. It belongs in the repository root." });
  }
});

// Create session with chosen agents
app.post("/session", (req, res) => {
  const { agents } = req.body;
  if (!Array.isArray(agents) || agents.length === 0) {
    return res.status(400).json({ error: "Choose at least one agent." });
  }
  postToCoral(res, "/sessions", { name: "dynamic-session", agents });
});

// Post a message
app.post("/sessions/:sessionId/messages", (req, res) => {
  const { content } = req.body;
  if (typeof content !== "string" || !content.trim()) {
    return res.status(400).json({ error: "Write a message first." });
  }
  const path = `/sessions/${encodeURIComponent(req.params.sessionId)}/messages`;
  postToCoral(res, path, { role: "user", content });
});

app.listen(4000, () => console.log("Backend running on port 4000"));
