import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Studio sign in — Alma Bella" }, { name: "robots", content: "noindex" }] }),
  component: AuthPage,
});

const field = "mt-1.5 w-full rounded-lg border border-input bg-card px-3 py-2.5 focus:border-primary";

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => { if (data.user) navigate({ to: "/admin" }); });
    const { data: sub } = supabase.auth.onAuthStateChange((e) => { if (e === "SIGNED_IN") navigate({ to: "/admin" }); });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")).trim();
    const password = String(f.get("password"));
    if (!/^\S+@\S+\.\S+$/.test(email)) return setMsg("Please enter a valid email.");
    if (password.length < 8) return setMsg("Password must be at least 8 characters.");
    setBusy(true); setMsg("");
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMsg(error.message);
    } else {
      const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + "/admin" } });
      setMsg(error ? error.message : "Check your email to confirm your account, then sign in.");
    }
    setBusy(false);
  }

  async function google() {
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/auth" });
    if (r.error) setMsg(r.error.message);
  }

  return (
    <section className="mx-auto max-w-md px-5 py-20">
      <p className="eyebrow">Studio area</p>
      <h1 className="mt-2 text-4xl">{mode === "in" ? "Sign in" : "Create account"}</h1>
      <p className="mt-2 text-sm text-muted-foreground">Only for the studio admin. Visitors don&apos;t need to sign in to use the website.</p>
      <button onClick={google} className="btn-outline-rose mt-8 w-full">Continue with Google</button>
      <form onSubmit={submit} className="mt-6 grid gap-4" noValidate>
        <label className="text-sm">Email<input name="email" type="email" autoComplete="email" className={field} /></label>
        <label className="text-sm">Password<input name="password" type="password" autoComplete={mode === "in" ? "current-password" : "new-password"} className={field} /></label>
        {msg && <p role="alert" className="text-sm text-primary">{msg}</p>}
        <button disabled={busy} className="btn-rose disabled:opacity-60">{mode === "in" ? "Sign in" : "Sign up"}</button>
      </form>
      <button onClick={() => { setMode(mode === "in" ? "up" : "in"); setMsg(""); }} className="mt-4 text-sm text-primary hover:underline">
        {mode === "in" ? "No account yet? Create one" : "Already have an account? Sign in"}
      </button>
    </section>
  );
}
