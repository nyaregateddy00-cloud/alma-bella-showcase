import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Studio sign in — Alma Bella" }, { name: "robots", content: "noindex" }] }),
  component: AuthPage,
});

const field = "mt-1.5 w-full rounded-lg border border-input bg-card px-3 py-2.5 focus:border-primary";

type AuthMode = "sign-in" | "reset-request" | "new-password";

function isPasswordSetupLink() {
  if (typeof window === "undefined") return false;
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const query = new URLSearchParams(window.location.search);
  return hash.get("type") === "invite" || query.get("type") === "invite";
}

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<AuthMode>(() => isPasswordSetupLink() ? "new-password" : "sign-in");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    const { data: subscription } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "PASSWORD_RECOVERY") {
        setMode("new-password");
        setMsg("");
        return;
      }
      if (event === "SIGNED_IN" && session?.user) {
        if (isPasswordSetupLink()) {
          setMode("new-password");
          setMsg("");
          return;
        }
        navigate({ to: "/admin" });
      }
    });

    void supabase.auth.getSession().then(({ data }) => {
      if (!active || !data.session?.user) return;
      if (isPasswordSetupLink() || window.location.hash.includes("type=recovery")) {
        setMode("new-password");
      } else {
        navigate({ to: "/admin" });
      }
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, [navigate]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? "").trim();
    const password = String(f.get("password") ?? "");
    setBusy(true);
    setMsg("");

    try {
      if (mode === "reset-request") {
        if (!/^\S+@\S+\.\S+$/.test(email)) {
          setMsg("Enter the email address for your admin account.");
          return;
        }
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin + "/auth",
        });
        if (error) {
          setMsg(error.message);
          return;
        }
        setMsg("Password reset email sent. Open the link in your email to choose a new password.");
        return;
      }

      if (mode === "new-password") {
        if (password.length < 8) {
          setMsg("Choose a password with at least 8 characters.");
          return;
        }
        if (password !== String(f.get("confirm-password") ?? "")) {
          setMsg("The passwords do not match.");
          return;
        }
        const { error } = await supabase.auth.updateUser({ password });
        if (error) {
          setMsg(error.message);
          return;
        }
        navigate({ to: "/admin" });
        return;
      }

      if (!/^\S+@\S+\.\S+$/.test(email)) {
        setMsg("Please enter a valid email.");
        return;
      }
      if (!password) {
        setMsg("Enter your password.");
        return;
      }
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMsg(error.message);
    } catch {
      setMsg(mode === "reset-request" ? "Could not send a reset email. Please try again." : "Authentication failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    setMsg("");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin + "/auth",
        queryParams: { login_hint: "nyaregat@gmail.com" },
      },
    });
    if (error) setMsg(error.message);
  }

  const heading = mode === "reset-request"
    ? "Reset your password"
    : mode === "new-password"
      ? "Choose a new password"
      : "Studio admin sign in";

  return (
    <section className="mx-auto max-w-md px-5 py-20">
      <p className="eyebrow">Studio area</p>
      <h1 className="mt-2 text-4xl">{heading}</h1>
      <p className="mt-2 text-sm text-muted-foreground">This area is for the studio admin only. Clients can browse services and photos without an account.</p>

      {mode === "sign-in" && (
        <button type="button" onClick={() => void google()} className="btn-outline-rose mt-8 w-full">Continue with Google</button>
      )}

      <form onSubmit={submit} className={`grid gap-4 ${mode === "sign-in" ? "mt-6" : "mt-8"}`} noValidate>
        {mode !== "new-password" && (
          <label className="text-sm">Email<input name="email" type="email" autoComplete="email" className={field} required /></label>
        )}
        {mode !== "reset-request" && (
          <label className="text-sm">{mode === "new-password" ? "New password" : "Password"}
            <input name="password" type="password" autoComplete={mode === "new-password" ? "new-password" : "current-password"} className={field} required minLength={mode === "new-password" ? 8 : undefined} />
          </label>
        )}
        {mode === "new-password" && (
          <label className="text-sm">Confirm new password<input name="confirm-password" type="password" autoComplete="new-password" className={field} required minLength={8} /></label>
        )}
        {msg && <p role="status" className="text-sm text-primary">{msg}</p>}
        <button disabled={busy} className="btn-rose disabled:opacity-60">
          {busy ? "Please wait…" : mode === "reset-request" ? "Send reset email" : mode === "new-password" ? "Save new password" : "Sign in"}
        </button>
      </form>

      <div className="mt-4 text-center text-sm">
        {mode === "sign-in" && (
          <button type="button" onClick={() => { setMode("reset-request"); setMsg(""); }} className="text-primary underline underline-offset-4">Forgot password?</button>
        )}
        {mode !== "sign-in" && (
          <button type="button" onClick={() => { setMode("sign-in"); setMsg(""); }} className="text-primary underline underline-offset-4">Back to sign in</button>
        )}
      </div>
    </section>
  );
}
