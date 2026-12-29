const API = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

/** Calls the backend: a GET, or a POST when there is a body. */
export async function call(path, body) {
  const options = body && {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
  const response = await fetch(API + path, options).catch(() => {
    throw new Error("The backend is not answering. Start it in the backend folder.");
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? `The backend answered with error ${response.status}.`);
  return data;
}
