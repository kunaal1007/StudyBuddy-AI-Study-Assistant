import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function HomePage() {
  const { user, token, clearSession } = useAuth();
  const [notes, setNotes] = useState([]);
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [statusText, setStatusText] = useState("");
  const [busy, setBusy] = useState(false);

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`
  };

  const loadAll = async () => {
    const notesRes = await fetch("http://localhost:5000/api/notes", { headers: authHeaders });
    if (notesRes.ok) setNotes(await notesRes.json());

    const histRes = await fetch("http://localhost:5000/api/notes/ai/history", { headers: authHeaders });
    if (histRes.ok) setHistory(await histRes.json());

    if (user?.role === "admin") {
      const statsRes = await fetch("http://localhost:5000/api/notes/admin/stats", { headers: authHeaders });
      if (statsRes.ok) setStats(await statsRes.json());
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const addNote = async (e) => {
    e.preventDefault();
    const res = await fetch("http://localhost:5000/api/notes", {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({ title, content })
    });
    if (res.ok) {
      setTitle("");
      setContent("");
      loadAll();
    }
  };

  const removeNote = async (id) => {
    await fetch(`http://localhost:5000/api/notes/${id}`, {
      method: "DELETE",
      headers: authHeaders
    });
    loadAll();
  };

  const runAI = async (noteId, requestType) => {
    setBusy(true);
    setStatusText("");
    try {
      const res = await fetch("http://localhost:5000/api/notes/ai", {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ noteId, requestType })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setStatusText("Generated and saved to history.");
      loadAll();
    } catch (err) {
      setStatusText(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ maxWidth: "820px", margin: "24px auto", fontFamily: "Arial, sans-serif" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h3>{user?.name} ({user?.role})</h3>
        <button onClick={clearSession}>Logout</button>
      </div>

      {statusText && <p style={{ background: "#eef2ff", padding: "8px" }}>{statusText}</p>}

      <form onSubmit={addNote} style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "20px" }}>
        <h4>Add Note</h4>
        <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <textarea rows="4" placeholder="Note content..." value={content} onChange={(e) => setContent(e.target.value)} required />
        <button type="submit">Save</button>
      </form>

      <h4>Notes</h4>
      {notes.map((n) => (
        <div key={n._id} style={{ border: "1px solid #d1d5db", padding: "10px", marginBottom: "10px" }}>
          <strong>{n.title}</strong>
          <p>{n.content}</p>
          <button disabled={busy} onClick={() => runAI(n._id, "summary")}>Summary</button>{" "}
          <button disabled={busy} onClick={() => runAI(n._id, "questions")}>Questions</button>{" "}
          <button disabled={busy} onClick={() => removeNote(n._id)}>Delete</button>
        </div>
      ))}

      <h4>AI History</h4>
      {history.map((h) => (
        <div key={h._id} style={{ border: "1px solid #e5e7eb", background: "#fafafa", padding: "10px", marginBottom: "10px" }}>
          <div><strong>{h.note?.title}</strong> — {h.requestType}</div>
          <pre style={{ whiteSpace: "pre-wrap", fontFamily: "inherit" }}>{h.aiResponse}</pre>
        </div>
      ))}

      {user?.role === "admin" && (
        <div style={{ marginTop: "24px" }}>
          <h4>Daily Usage Stats</h4>
          <table border="1" cellPadding="6" style={{ borderCollapse: "collapse", width: "100%" }}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Name</th>
                <th>Email</th>
                <th>Requests</th>
              </tr>
            </thead>
            <tbody>
              {stats.map((row, idx) => (
                <tr key={idx}>
                  <td>{row.date}</td>
                  <td>{row.name}</td>
                  <td>{row.email}</td>
                  <td>{row.requestsCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
