import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [errorMsg, setErrorMsg] = useState("");

  const { saveSession } = useAuth();
  const navigate = useNavigate();

  const onFormSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    const route = isRegister ? "/api/auth/register" : "/api/auth/login";
    const payload = isRegister ? { name, email, password, role } : { email, password };

    try {
      const res = await fetch(`http://localhost:5000${route}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Request failed");
      saveSession(data.user, data.accessToken);
      navigate("/home");
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  return (
    <div style={{ maxWidth: "420px", margin: "40px auto", fontFamily: "Arial, sans-serif" }}>
      <h2>{isRegister ? "Create Account" : "Sign In"}</h2>
      {errorMsg && <p style={{ color: "crimson" }}>{errorMsg}</p>}
      <form onSubmit={onFormSubmit} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {isRegister && (
          <>
            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="student">Student</option>
              <option value="admin">Admin</option>
            </select>
          </>
        )}
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">{isRegister ? "Register" : "Login"}</button>
      </form>
      <p
        onClick={() => setIsRegister(!isRegister)}
        style={{ marginTop: "12px", color: "#1a56db", cursor: "pointer" }}
      >
        {isRegister ? "Have an account? Login" : "New here? Register"}
      </p>
    </div>
  );
}
