import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Studio sign in — Alma Bella" }, { name: "robots", content: "noindex" }] }),
  component: AuthPage,
});

const field = "mt-1.5 w-full rounded-lg border border-input bg-card px-3 py-2.5 focus:border-primary";

function AuthPage() {
  const navigate = useNavigate();
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    const autoLoginKey = "alma-bella-admin-google-auto-login";

    void supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      if (data.user) {
        sessionStorage.removeItem(autoLoginKey);
        navigate({ to: "/admin" });
        return;
      }
      // Start Google sign-in automatically once. If OAuth returns an error,
      // the marker prevents a redirect loop and leaves the manual controls usable.
      if (!sessionStorage.getItem(autoLoginKey)) {
        sessionStorage.setItem(autoLoginKey, "started");
        void google(true);
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((e) => {
      if (e === "SIGNED_IN") {
        sessionStorage.removeItem(autoLoginKey);
        navigate({ to: "/admin" });
      }
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [navigate]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")).trim();
    const password = String(f.get("password"));
    if (!/^\S+@\S+\.\S+$/.test(email)) return setMsg("Please enter a valid email.");
    if (!password) return setMsg("Enter your password.");
    setBusy(true); setMsg("");
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMsg(error.message);
    } catch {
      setMsg("Sign in failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function google(automatic = false) {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin + "/auth",
        queryParams: { login_hint: "nyaregat@gmail.com" },
      },
    });
    if (error) {
      setMsg(automatic ? "Automatic Google sign-in could not start. Use the Google button below to retry." : error.message);
    }
  }

  return (
    <section className="mx-auto max-w-md px-5 py-20">
      <p className="eyebrow">Studio area</p>
      <h1 className="mt-2 text-4xl">Studio admin sign in</h1>
      <p className="mt-2 text-sm text-muted-foreground">This area is for the studio admin only. Clients can browse services and photos without an account.</p>
      <button onClick={google} className="btn-outline-rose mt-8 w-full">Continue with Google</button>
      <form onSubmit={submit} className="mt-6 grid gap-4" noValidate>
        <label className="text-sm">Email<input name="email" type="email" autoComplete="email" className={field} /></label>
        <label className="text-sm">Password<input name="password" type="password" autoComplete="current-password" className={field} /></label>
        {msg && <p role="alert" className="text-sm text-primary">{msg}</p>}
        <button disabled={busy} className="btn-rose disabled:opacity-60">{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </section>
  );
}

