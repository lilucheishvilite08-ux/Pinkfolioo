import { useState } from "react";
import API from "../api/axios";
import "./Login.css";

function Login({ onLoginSuccess }) {
  const [isRegistering, setIsRegistering] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      if (isRegistering) {
        // REGISTER
        const response = await API.post("/auth/register", {
          name,
          email,
          password,
        });

        // Log in automatically after registration
        const loginResponse = await API.post("/auth/login", {
          email,
          password,
        });

        localStorage.setItem("token", loginResponse.data.token);

        onLoginSuccess();
      } else {
        // LOGIN
        const response = await API.post("/auth/login", {
          email,
          password,
        });

        localStorage.setItem("token", response.data.token);

        onLoginSuccess();
      }
    } catch (error) {
      console.error("Authentication error:", error);

      setError(
        error.response?.data?.message ||
          error.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setIsRegistering(!isRegistering);
    setError("");
    setName("");
    setEmail("");
    setPassword("");
  };

  return (
    <main className="login-page">
      <section className="login-card">
        <h1>
          {isRegistering ? "Join Pinkfolio ♡" : "Welcome back to Pinkfolio 🎀"}
        </h1>

        <p>
          {isRegistering
            ? "Create your own little art space."
            : "Log in to enter your studio."}
        </p>

        <form onSubmit={handleSubmit}>
          {isRegistering && (
            <div>
              <label htmlFor="name">Your name</label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </div>
          )}

          <div>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div>
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={isRegistering ? 8 : undefined}
              required
            />
          </div>

          <button type="submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : isRegistering
                ? "Create account ♡"
                : "Log in"}
          </button>
        </form>

        {error && <p className="login-error">{error}</p>}

        <div className="login-switch">
          {isRegistering ? "Already have an account? " : "New to Pinkfolio? "}

          <button type="button" onClick={switchMode}>
            {isRegistering ? "Log in" : "Create account"}
          </button>
        </div>
      </section>
    </main>
  );
}

export default Login;
