import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck, User } from "lucide-react";
import api from "../api";
import { IMG_FALLBACK } from "../data/menuData";

export default function AuthPage({ onLogin, register = false }) {
  const [loginRole, setLoginRole] = useState("STUDENT");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function switchLoginRole(role) {
    setLoginRole(role);
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      const endpoint = register ? "/auth/register" : "/auth/login";
      const payload = register
        ? { name, email, password }
        : { email, password, role: loginRole };

      const response = await api.post(endpoint, payload);
      onLogin(response.data);
    } catch (err) {
      const serverMsg = err.response?.data?.message;
      setError(serverMsg || "Cannot connect to server. Check that the backend is running.");
    } finally {
      setBusy(false);
    }
  }

  let eyebrow = "STUDENT ACCESS";
  let title = "Student Login";
  let subtitle = "Log in to order your campus favourites.";

  if (register) {
    eyebrow = "CREATE YOUR ACCOUNT";
    title = "Join CampusBite";
    subtitle = "Create a student account to start ordering.";
  } else if (loginRole === "ADMIN") {
    eyebrow = "CANTEEN STAFF ACCESS";
    title = "Admin Login";
    subtitle = "Sign in to manage incoming orders and the canteen menu.";
  }

  return (
    <div className="auth-layout">
      <div className="auth-art">
        <div className="eyebrow">WELCOME TO CAMPUSBITE</div>
        <h2>Good food<br /><em>on your time.</em></h2>
        <p>Your campus canteen, made simpler. Order ahead for your break or manage kitchen orders from one portal.</p>
        <img
          src="/images/vada-pav-chai-combo.jpg"
          onError={(e) => { e.currentTarget.src = IMG_FALLBACK; }}
          alt="CampusBite snacks"
        />
      </div>

      <form className="auth-card" onSubmit={handleSubmit}>
        {!register && (
          <div className="role-switch" role="tablist" aria-label="Choose login type">
            <button
              type="button"
              role="tab"
              aria-selected={loginRole === "STUDENT"}
              className={loginRole === "STUDENT" ? "role-tab active" : "role-tab"}
              onClick={() => switchLoginRole("STUDENT")}
            >
              <User size={15} /> Student Login
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={loginRole === "ADMIN"}
              className={loginRole === "ADMIN" ? "role-tab active" : "role-tab"}
              onClick={() => switchLoginRole("ADMIN")}
            >
              <ShieldCheck size={15} /> Admin Login
            </button>
          </div>
        )}

        <div className="eyebrow">{eyebrow}</div>
        <h2>{title}</h2>
        <p>{subtitle}</p>

        {register && (
          <label>
            Full name
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
          </label>
        )}

        <label>
          Email address
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={loginRole === "ADMIN" && !register ? "admin@example.com" : "student@example.com"}
          />
        </label>

        <label>
          Password
          <input
            type="password"
            minLength="6"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
          />
        </label>

        {error && <div className="form-error">{error}</div>}

        <button className="button button-dark full-button" disabled={busy}>
          {busy ? "Please wait..." : register ? "Create account" : `Log in as ${loginRole === "ADMIN" ? "Admin" : "Student"}`}
          <ArrowRight size={16} />
        </button>

        {(register || loginRole === "STUDENT") && (
          <div className="auth-switch">
            {register ? "Already have an account?" : "New to CampusBite?"}{" "}
            <Link to={register ? "/login" : "/register"}>{register ? "Log in" : "Create an account"}</Link>
          </div>
        )}
      </form>
    </div>
  );
}
