import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { GROK_PROVIDERS, authClient, signIn } from "@/lib/auth/client";

export const Route = createFileRoute("/login")({ component: LoginPage });

function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const result =
        mode === "up"
          ? await authClient.signUp.email({ email: email.trim(), password, name: name.trim() || "You" })
          : await authClient.signIn.email({ email: email.trim(), password });
      if (result.error) {
        setError(result.error.message || "Could not sign in.");
        return;
      }
      await navigate({ to: "/" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-canvas p-6 text-fg">
      <div className="w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-semibold">{mode === "up" ? "Create your account" : "Log in"}</h1>
        <p className="text-sm text-muted">Your chats, settings, and plugins stay with this account.</p>
        <div className="space-y-2">
          {GROK_PROVIDERS.map((provider) => (
            <button
              key={provider.providerId}
              type="button"
              className="h-11 w-full rounded-full border border-line text-sm hover:bg-hover"
              onClick={() => signIn(provider.providerId, { callbackURL: "/" })}
            >
              Continue with {provider.label}
            </button>
          ))}
        </div>
        <form className="space-y-3" onSubmit={submit}>
          {mode === "up" && (
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Name"
              className="h-11 w-full rounded-full border border-line bg-transparent px-4 outline-none focus:border-fg"
            />
          )}
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Email"
            className="h-11 w-full rounded-full border border-line bg-transparent px-4 outline-none focus:border-fg"
          />
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Password (8+ characters)"
            className="h-11 w-full rounded-full border border-line bg-transparent px-4 outline-none focus:border-fg"
          />
          {error && <p className="text-sm text-danger">{error}</p>}
          <button type="submit" disabled={busy} className="h-11 w-full rounded-full bg-accent text-sm font-medium text-accent-fg disabled:opacity-60">
            {busy ? "Please wait…" : mode === "up" ? "Sign up" : "Log in"}
          </button>
        </form>
        <button type="button" className="w-full text-sm text-muted" onClick={() => setMode(mode === "in" ? "up" : "in")}>
          {mode === "in" ? "Need an account? Sign up" : "Already have an account? Log in"}
        </button>
      </div>
    </main>
  );
}
