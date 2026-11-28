import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Activity, ArrowLeft, LoaderCircle } from "lucide-react";
import { useAuth } from "@/lib/supabaseAuth";

const copy = {
  login: { title: "Welcome back", subtitle: "Pick up your NEET prep where you left off.", action: "Sign in", link: "Create account", linkTo: "/register", linkText: "New to NEET Pulse?" },
  register: { title: "Create your account", subtitle: "Your progress will stay with your account.", action: "Create account", link: "Sign in", linkTo: "/login", linkText: "Already have an account?" },
  forgot: { title: "Reset your password", subtitle: "We’ll email you a secure reset link.", action: "Send reset link", link: "Back to sign in", linkTo: "/login", linkText: "Remembered it?" },
  reset: { title: "Choose a new password", subtitle: "Use at least 8 characters.", action: "Update password", link: "Back to sign in", linkTo: "/login", linkText: "Need a new reset link?" },
};

export default function AuthPage({ mode }) {
  const navigate = useNavigate();
  const auth = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const text = copy[mode];

  useEffect(() => { if (mode === "login" && auth.user) navigate({ to: "/", replace: true }); }, [auth.user, mode, navigate]);

  async function submit(event) {
    event.preventDefault();
    setError(""); setMessage(""); setBusy(true);
    try {
      if (mode === "login") { await auth.signIn(email, password); await navigate({ to: "/" }); }
      if (mode === "register") {
        const result = await auth.signUp(email, password);
        if (result.access_token) { await auth.signIn(email, password); await navigate({ to: "/" }); }
        else setMessage("Check your inbox for a confirmation link, then sign in here.");
      }
      if (mode === "forgot") { await auth.sendPasswordReset(email); setMessage("If an account exists for that email, a reset link is on its way."); }
      if (mode === "reset") { await auth.updatePassword(password); setMessage("Password updated. You can now sign in with it."); setPassword(""); }
    } catch (cause) { setError(cause?.message || "Something went wrong. Please try again."); }
    finally { setBusy(false); }
  }

  function continueWithGoogle() {
    setError("");
    try { auth.signInWithGoogle(); }
    catch (cause) { setError(cause?.message || "Google sign-in could not be started."); }
  }

  return (
    <main className="min-h-dvh bg-[#090807] px-5 py-8 text-[#f2f3ef]">
      <div className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-md flex-col justify-center">
        <Link to="/" className="mb-10 inline-flex w-fit items-center gap-2 text-sm text-white/55 transition hover:text-white">
          <ArrowLeft className="h-4 w-4" /> NEET Pulse
        </Link>
        <div className="mb-7 flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl border border-[#826a3a] bg-[#2a2418] text-[#d9b661]"><Activity className="h-6 w-6" /></div>
          <div><div className="font-black tracking-tight">NEET<span className="text-[#d9b661]">PULSE</span></div><div className="text-xs text-white/40">Your preparation, in rhythm.</div></div>
        </div>
        <section className="rounded-2xl border border-white/10 bg-[#100e0b] p-6 shadow-2xl shadow-black/30 sm:p-8">
          <h1 className="text-2xl font-bold tracking-tight">{text.title}</h1>
          <p className="mt-2 text-sm text-white/55">{text.subtitle}</p>
          {(mode === "login" || mode === "register") && <>
            <button type="button" disabled={!auth.configured} onClick={continueWithGoogle} className="mt-6 flex h-11 w-full items-center justify-center gap-3 rounded-lg border border-[#d9b661]/50 bg-[#0b0a08] px-4 font-semibold text-white transition hover:border-[#d9b661] hover:bg-[#17140f] disabled:cursor-not-allowed disabled:opacity-55"><span aria-hidden="true" className="grid h-5 w-5 place-items-center rounded-full bg-white text-[13px] font-black text-[#4285f4]">G</span>Continue with Google</button>
            <div className="my-5 flex items-center gap-3 text-[10px] uppercase tracking-[.16em] text-white/35"><span className="h-px flex-1 bg-white/10"/>or continue with email<span className="h-px flex-1 bg-white/10"/></div>
          </>}
          <form className="mt-7 space-y-4" onSubmit={submit}>
            {mode !== "reset" && <label className="block text-sm font-medium text-white/75">Email
              <input autoComplete="email" required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-[#0b0a08] px-3 text-white outline-none transition placeholder:text-white/25 focus:border-[#d9b661]/70" placeholder="you@example.com" />
            </label>}
            {mode !== "forgot" && <label className="block text-sm font-medium text-white/75">{mode === "reset" ? "New password" : "Password"}
              <input autoComplete={mode === "login" ? "current-password" : "new-password"} required minLength={mode === "login" ? 1 : 8} type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-[#0b0a08] px-3 text-white outline-none transition placeholder:text-white/25 focus:border-[#d9b661]/70" placeholder={mode === "login" ? "Your password" : "At least 8 characters"} />
            </label>}
            {mode === "login" && <div className="-mt-1 text-right"><Link to="/forgot-password" className="text-xs text-[#d9b661] hover:underline">Forgot password?</Link></div>}
            {error && <p role="alert" className="rounded-lg border border-red-400/20 bg-red-400/10 px-3 py-2 text-sm text-red-200">{error}</p>}
            {message && <p role="status" className="rounded-lg border border-[#d9b661]/20 bg-[#d9b661]/10 px-3 py-2 text-sm text-[#ead9a8]">{message}</p>}
            <button disabled={busy || !auth.configured} className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#a88847] bg-[#2a2418] px-4 font-bold text-[#e4c679] transition hover:bg-[#38301e] disabled:cursor-not-allowed disabled:opacity-55">
              {busy && <LoaderCircle className="h-4 w-4 animate-spin" />}{text.action}
            </button>
          </form>
          {!auth.configured && <p className="mt-4 text-xs text-amber-200/80">Account setup is being connected. Please try again after the next site update.</p>}
          <p className="mt-6 border-t border-white/10 pt-5 text-center text-sm text-white/50">{text.linkText} <Link to={text.linkTo} className="font-semibold text-[#d9b661] hover:underline">{text.link}</Link></p>
        </section>
        <p className="mt-5 text-center text-xs text-white/30">Your study data is private to your account.</p>
      </div>
    </main>
  );
}

