"use client";
import { useState } from "react";
import { Logo } from "@/components/Logo";
import { request, useStore } from "@/components/Store";

export default function LoginPage() {
  const { session } = useStore();
  const [signup, setSignup] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const action = signup ? "Create account" : "Sign in";
  return (
    <div className="login-shell">
      <section className="login-brand">
        <div className="login-brand__content">
          <Logo light />
          <h1>Your car shortlist, in one place.</h1>
          <p className="login-brand__text">
            Save cars and track your enquiries across devices.
          </p>
        </div>
      </section>
      <section className="login-panel">
        <div className="login-card">
          {session?.user ? (
            <a href="/customer" className="btn btn--primary">
              Open my account
            </a>
          ) : (
            <>
              <h2>{action}</h2>
              <form
                className="login-form"
                key={action}
                onSubmit={async (event) => {
                  event.preventDefault();
                  setBusy(true);
                  setError("");
                  try {
                    await request(
                      signup ? "register" : "login",
                      Object.fromEntries(new FormData(event.currentTarget)),
                    );
                    window.location.replace("/customer");
                  } catch (e) {
                    setError((e as Error).message);
                    setBusy(false);
                  }
                }}
              >
                {signup && (
                  <label className="login-field">
                    Full name
                    <input
                      name="name"
                      className="input"
                      autoComplete="name"
                      minLength={2}
                      maxLength={80}
                      required
                    />
                  </label>
                )}
                <label className="login-field">
                  Email
                  <input
                    name="email"
                    className="input"
                    type="email"
                    autoComplete="username"
                    required
                  />
                </label>
                <label className="login-field">
                  Password
                  <input
                    name="password"
                    className="input"
                    type="password"
                    autoComplete={signup ? "new-password" : "current-password"}
                    minLength={12}
                    maxLength={128}
                    required
                  />
                </label>
                {signup && <small>Use at least 12 characters.</small>}
                {error && <p role="alert">{error}</p>}
                <button className="btn btn--primary" disabled={busy}>
                  {busy ? "Please wait…" : action}
                </button>
                <button
                  type="button"
                  className="text-btn"
                  disabled={busy}
                  onClick={() => {
                    setSignup(!signup);
                    setError("");
                  }}
                >
                  {signup ? "Already registered? Sign in" : "Create account"}
                </button>
              </form>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
