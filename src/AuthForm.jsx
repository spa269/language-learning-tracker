import { useState } from 'react';
import { supabase } from './supabaseClient';

//login / sign up screen (shown when the user is not logged in)
function AuthForm() {
  const [mode, setMode] = useState("login"); //"login" or "signup"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault(); //stop the page from reloading
    setLoading(true);
    setMessage("");

    const { error } =
      mode === "login"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });

    setLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }
    if (mode === "signup") {
      setMessage("Check your email to confirm your account! 📧");
    }
    //when login succeeds, App notices the new session and shows the tracker
  }

  return (
    <div className="auth-page">
      <h1>LinguaBloom 🌸🌱</h1>
      <form className="auth-form" onSubmit={handleSubmit}>
        <h2>{mode === "login" ? "Log in" : "Sign up"}</h2>

        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
          />
        </label>

        <button className="auth-submit" type="submit" disabled={loading}>
          {loading ? "..." : mode === "login" ? "Log in" : "Sign up"}
        </button>

        {message && <p className="auth-message">{message}</p>}

        <button
          type="button"
          className="auth-switch"
          onClick={() => {
            setMode(mode === "login" ? "signup" : "login");
            setMessage("");
          }}
        >
          {mode === "login"
            ? "No account yet? Sign up"
            : "Already have an account? Log in"}
        </button>
      </form>
    </div>
  );
}

export default AuthForm;
