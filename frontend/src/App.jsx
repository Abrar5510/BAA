import { useEffect, useState } from "react";
import { Conversation } from "./Conversation.jsx";
import { call } from "./api.js";

export default function App() {
  const [agents, setAgents] = useState(null);
  const [selected, setSelected] = useState([]);
  const [sessionId, setSessionId] = useState(null);
  const [error, setError] = useState("");
  const [starting, setStarting] = useState(false);

  function loadAgents() {
    setError("");
    setAgents(null);
    call("/agents").then(setAgents, (problem) => setError(problem.message));
  }

  useEffect(loadAgents, []);

  function toggle(agent) {
    setSelected(selected.includes(agent) ? selected.filter((name) => name !== agent) : [...selected, agent]);
  }

  async function start(event) {
    event.preventDefault();
    setError("");
    setStarting(true);
    try {
      const session = await call("/session", { agents: selected });
      if (!session.id) throw new Error("Coral Server started no session.");
      setSessionId(session.id);
    } catch (problem) {
      setError(problem.message);
    } finally {
      setStarting(false);
    }
  }

  return (
    <main>
      <form className="agents" onSubmit={start}>
        <h1>Multi Agent Demo</h1>
        <fieldset disabled={Boolean(sessionId)}>
          <legend>{sessionId ? "In this session" : "Choose who joins"}</legend>
          {!agents && !error && <p>Reading the agent list…</p>}
          {agents?.length === 0 && <p>registry.toml lists no agents yet.</p>}
          <div className="choices">
            {agents?.map((agent) => (
              <label key={agent}>
                <input type="checkbox" checked={selected.includes(agent)} onChange={() => toggle(agent)} />
                {agent}
              </label>
            ))}
          </div>
        </fieldset>

        {error && <p className="problem" role="alert">{error}</p>}
        {!agents && error && <button type="button" onClick={loadAgents}>Try again</button>}
        {agents?.length > 0 && !sessionId && (
          <button disabled={selected.length === 0 || starting}>{starting ? "Starting…" : "Start session"}</button>
        )}
        {sessionId && <button type="button" onClick={() => setSessionId(null)}>Leave session</button>}
      </form>

      <Conversation key={sessionId} sessionId={sessionId} />
    </main>
  );
}
