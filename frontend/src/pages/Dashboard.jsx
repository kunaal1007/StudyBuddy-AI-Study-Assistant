import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user, token, logoutUser } = useAuth();
  const [notes, setNotes] = useState([]);
  const [history, setHistory] = useState([]);
  const [adminStats, setAdminStats] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loadingAI, setLoadingAI] = useState(false);
  const [msg, setMsg] = useState('');

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  };

  const fetchData = async () => {
    const notesRes = await fetch('http://localhost:5000/api/notes', { headers });
    if (notesRes.ok) setNotes(await notesRes.json());

    const histRes = await fetch('http://localhost:5000/api/notes/ai/history', { headers });
    if (histRes.ok) setHistory(await histRes.json());

    if (user?.role === 'admin') {
      const statsRes = await fetch('http://localhost:5000/api/notes/admin/stats', { headers });
      if (statsRes.ok) setAdminStats(await statsRes.json());
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddNote = async (e) => {
    e.preventDefault();
    const res = await fetch('http://localhost:5000/api/notes', {
      method: 'POST',
      headers,
      body: JSON.stringify({ title, content })
    });
    if (res.ok) {
      setTitle('');
      setContent('');
      fetchData();
    }
  };

  const handleDeleteNote = async (id) => {
    await fetch(`http://localhost:5000/api/notes/${id}`, { method: 'DELETE', headers });
    fetchData();
  };

  const handleGenerateAI = async (noteId, requestType) => {
    setLoadingAI(true);
    setMsg('');
    try {
      const res = await fetch('http://localhost:5000/api/notes/ai/generate', {
        method: 'POST',
        headers,
        body: JSON.stringify({ noteId, requestType })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setMsg('AI Output Generated! Check AI History below.');
      fetchData();
    } catch (err) {
      setMsg(`Error: ${err.message}`);
    } finally {
      setLoadingAI(false);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '20px auto', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Welcome, {user?.name} ({user?.role})</h2>
        <button onClick={logoutUser}>Logout</button>
      </div>

      {msg && <p style={{ padding: '10px', background: '#f0f0f0', fontWeight: 'bold' }}>{msg}</p>}

      <form onSubmit={handleAddNote} style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
        <h3>Create New Study Note</h3>
        <input placeholder="Note Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <textarea rows="4" placeholder="Paste your lecture notes here..." value={content} onChange={(e) => setContent(e.target.value)} required />
        <button type="submit">Save Note</button>
      </form>

      <h3>Your Saved Notes</h3>
      {notes.map((note) => (
        <div key={note._id} style={{ border: '1px solid #ccc', padding: '12px', marginBottom: '10px' }}>
          <h4>{note.title}</h4>
          <p>{note.content}</p>
          <button disabled={loadingAI} onClick={() => handleGenerateAI(note._id, 'summary')}>
            {loadingAI ? 'Generating...' : 'Generate Summary'}
          </button>{' '}
          <button disabled={loadingAI} onClick={() => handleGenerateAI(note._id, 'questions')}>
            {loadingAI ? 'Generating...' : 'Practice Questions'}
          </button>{' '}
          <button onClick={() => handleDeleteNote(note._id)} style={{ color: 'red' }}>Delete</button>
        </div>
      ))}

      <h3>AI Study History</h3>
      {history.map((item) => (
        <div key={item._id} style={{ background: '#f9f9f9', border: '1px solid #ddd', padding: '12px', marginBottom: '10px' }}>
          <strong>Note: {item.note?.title} | Type: {item.requestType.toUpperCase()}</strong>
          <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>{item.aiResponse}</pre>
        </div>
      ))}

      {user?.role === 'admin' && (
        <div style={{ marginTop: '30px', padding: '15px', border: '2px solid black' }}>
          <h3>Admin Panel: Daily AI Usage Stats</h3>
          <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th>Date</th>
                <th>User Name</th>
                <th>Email</th>
                <th>Requests Count</th>
              </tr>
            </thead>
            <tbody>
              {adminStats.map((s, idx) => (
                <tr key={idx}>
                  <td>{s.date}</td>
                  <td>{s.userName}</td>
                  <td>{s.userEmail}</td>
                  <td>{s.totalRequests}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
