import { useState } from "react";
import { loginUser } from "./api";

export default function Login({ setToken }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await loginUser(username, password);

      if (!res.ok) {
        alert("Invalid login");
        return;
      }

      const data = await res.json();

      localStorage.setItem("token", data.token);
console.log(data.token);

      // 🔥 SAFE CALL (prevents crash)
      if (typeof setToken === "function") {
        setToken(data.token);
      } else {
        console.warn("setToken is not passed from parent");
      }

    } catch (error) {
      console.error("Login error:", error);
      alert("Server error");
    }
  };

  return (
    <form onSubmit={handleLogin}>
      <h2>Login</h2>

      <input
        placeholder="Username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <button type="submit">Login</button>
    </form>
  );
}