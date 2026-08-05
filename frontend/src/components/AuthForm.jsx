import { useState } from "react";
import { api } from "../api.js";
import ScallopEdge from "./ScallopEdge.jsx";
import StickerStar from "./StickerStar.jsx";

export default function AuthForm({ onAuth }) {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result =
        mode === "login" ? await api.login(email, password) : await api.register(name, email, password);
      onAuth(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-card">
      <ScallopEdge color="#ff6fa5" />
      <StickerStar className="auth-star" />

      <p className="eyebrow">✿ lovers club, todo edition</p>
      <h1>To do list</h1>
      <p className="subtitle">{mode === "login" ? "Welcome back, cutie!" : "Let's get you set up"}</p>

      <form onSubmit={handleSubmit}>
        {mode === "register" && (
          <input
            type="text"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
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
          minLength={6}
        />

        {error && <p className="error-text">{error}</p>}

        <button type="submit" className="btn-primary btn-block" disabled={loading}>
          {loading ? "Please wait..." : mode === "login" ? "Log in ✨" : "Create account ✨"}
        </button>
      </form>

      <button className="link-btn" onClick={() => setMode(mode === "login" ? "register" : "login")}>
        {mode === "login" ? "Need an account? Sign up" : "Already have an account? Log in"}
      </button>
    </div>
  );
}
