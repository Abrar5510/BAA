import { useEffect, useRef, useState } from "react";
import { call } from "./api.js";

/** The reply's text, or everything Coral Server sent when it has none. */
const textOf = (reply) => (typeof reply.content === "string" ? reply.content : JSON.stringify(reply, null, 2));

export function Conversation({ sessionId }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  // Keep the newest reply and the message box in view as the conversation grows
  const form = useRef(null);
  useEffect(() => {
    if (messages.length > 0) form.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  async function send(event) {
    event.preventDefault();
    const content = input.trim();
    if (!content) return;
    setError("");
    setSending(true);
    try {
      const reply = await call(`/sessions/${encodeURIComponent(sessionId)}/messages`, { content });
      setMessages((before) => [
        ...before,
        { from: "You", text: content },
        { from: reply.role ?? "Coral Server", text: textOf(reply) },
      ]);
      setInput("");
    } catch (problem) {
      setError(problem.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="conversation" aria-label="Conversation">
      <div className="messages" role="log">
        {messages.length === 0 && (
          <p className="empty">{sessionId ? "The session is open. Say what you need." : "Start a session to talk to the agents."}</p>
        )}
        {messages.map((message, index) => (
          <article key={index} className={message.from === "You" ? "mine" : undefined}>
            <h2>{message.from}</h2>
            <p>{message.text}</p>
          </article>
        ))}
      </div>

      {sessionId && (
        <form ref={form} className="write" onSubmit={send}>
          <label htmlFor="message">Message</label>
          <textarea id="message" rows={3} value={input} onChange={(event) => setInput(event.target.value)} />
          {error && <p className="problem" role="alert">{error}</p>}
          <button disabled={sending || !input.trim()}>{sending ? "Waiting for a reply…" : "Send"}</button>
        </form>
      )}
    </section>
  );
}
