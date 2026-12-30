"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";
import { DEMO_CREDENTIALS, loginDemo } from "@/lib/demo-auth";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState("");

  const selectedCredential = useMemo(
    () => DEMO_CREDENTIALS.find((item) => item.email.toLowerCase() === email.trim().toLowerCase()),
    [email],
  );

  const fillCredential = (roleEmail: string, rolePassword: string) => {
    setEmail(roleEmail);
    setPassword(rolePassword);
    setError("");
  };

  const copyCredential = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      setTimeout(() => setCopied(""), 1500);
    } catch {
      setCopied("");
    }
  };

  const validate = () => {
    if (!email.trim()) return "Email is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return "Enter a valid email.";
    if (!password) return "Password is required.";
    return "";
  };

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setLoading(true);
    setError("");
    await new Promise((resolve) => setTimeout(resolve, 300));
    const session = loginDemo(email, password);
    setLoading(false);
    if (!session) {
      setError("Invalid email or password. Use one of the demo credentials below.");
      return;
    }
    router.push(session.role === "Customer" ? "/customer" : "/admin");
  };

  return (
    <div className="login-shell">
      <section className="login-brand" aria-label="REVORA demo brand">
        <div className="login-brand__content">
          <Logo light />
          <p className="eyebrow login-brand__eyebrow">REVORA Demo</p>
          <h1>Your Dealership. Your Dashboard.</h1>
          <p className="login-brand__text">
            Explore a simulated showroom experience with inventory, leads, customers and sales workflows. This is a
            frontend demo only.
          </p>
        </div>
      </section>

      <section className="login-panel">
        <div className="login-card">
          <h2>Welcome Back</h2>
          <p className="login-card__subtitle">Sign in to explore the REVORA demo.</p>

          <div className="notice notice--spaced" role="status">
            Demo Mode – Not Secure Authentication. This login is a frontend simulation only.
          </div>

          <form onSubmit={onSubmit} className="login-form" noValidate>
            <label className="login-field">
              Email
              <input
                className="input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
              />
            </label>
            <label className="login-field">
              Password
              <div className="login-password">
                <input
                  className="input"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button type="button" className="btn btn--outline btn--sm" onClick={() => setShowPassword((v) => !v)}>
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </label>
            {error ? <p className="form-error">{error}</p> : null}
            <button type="submit" className="btn btn--primary login-submit" disabled={loading}>
              {loading ? "Signing in…" : "Login"}
            </button>
          </form>

          <h3 className="login-credentials__title">Demo Credentials</h3>
          <p className="login-credentials__intro">Select a demo account or copy its credentials.</p>
          <div className="login-credentials">
            {DEMO_CREDENTIALS.map((item) => (
              <div className="login-credential" key={item.role}>
                <h4>{item.role}</h4>
                <p>{item.email}</p>
                <p>{item.password}</p>
                <div className="login-credential__actions">
                  <button type="button" className="btn btn--outline btn--sm" onClick={() => fillCredential(item.email, item.password)}>
                    Use
                  </button>
                  <button type="button" className="btn btn--dark btn--sm" onClick={() => copyCredential(`${item.email} / ${item.password}`, item.role)}>
                    Copy
                  </button>
                </div>
                {copied === item.role ? <p className="login-copied">Copied.</p> : null}
              </div>
            ))}
          </div>
          {selectedCredential ? <p className="login-selected">Selected demo role: {selectedCredential.role}</p> : null}
        </div>
      </section>
    </div>
  );
}