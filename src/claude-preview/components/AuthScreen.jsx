import { useEffect, useState } from "react";
import { Logo } from "./ui";
import { read, write, users, genUsername } from "../lib/storage";

const API = "/api/public/student-account";

const uhApi = (body) =>
  fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
    .then((r) => r.json())
    .catch(() => ({ error: "network" }));

const Spinner = () => <span className="spinner"></span>;

/* ================= FORGOT PASSWORD (3 steps) ================= */
function ForgotPassword({ onBackToLogin }) {
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null); // { text, ok }

  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [code, setCode] = useState("");
  const [verifiedCode, setVerifiedCode] = useState("");
  const [p1, setP1] = useState("");
  const [p2, setP2] = useState("");

  const showMsg = (text, ok = false) => setMsg({ text, ok });

  const submitStep1 = async (e) => {
    e.preventDefault();
    const u = username.trim().toLowerCase();
    const ph = phone.trim();
    const em = email.trim().toLowerCase();
    if (!u || !ph || !em) return showMsg("Please fill in all three fields.");
    setBusy(true);
    const r = await uhApi({ action: "forgot_start", username: u, phone: ph, email: em });
    setBusy(false);
    if (!r.ok) {
      return showMsg(r.error === "network" ? "Could not connect. Please try again." : "Details do not match our records");
    }
    setMsg(null);
    setUsername(u);
    setSentTo(em);
    setStep(2);
  };

  const submitStep2 = async (e) => {
    e.preventDefault();
    if (code.length !== 6) return showMsg("Enter the 6-digit code.");
    setBusy(true);
    const r = await uhApi({ action: "forgot_verify", username, code });
    setBusy(false);
    if (!r.ok) return showMsg("Incorrect or expired code.");
    setMsg(null);
    setVerifiedCode(code);
    setStep(3);
  };

  const submitStep3 = async (e) => {
    e.preventDefault();
    if (p1.length < 6) return showMsg("Password min 6 chars");
    if (p1 !== p2) return showMsg("Passwords do not match.");
    setBusy(true);
    const r = await uhApi({ action: "forgot_reset", username, code: verifiedCode, password: p1 });
    if (!r.ok) {
      setBusy(false);
      return showMsg("Incorrect or expired code. Please start again.");
    }
    const all = users().map((x) =>
      String(x.username || "").toLowerCase() === username ? { ...x, password: p1 } : x
    );
    write("users", all);
    localStorage.removeItem("uh_student_session");
    showMsg("Password updated. Please login with your new password.", true);
    setTimeout(onBackToLogin, 1500);
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-5 py-10">
      <main className="w-full max-w-md">
        <div className="mb-6">
          <span className="inline-block">
            <Logo textNavy />
          </span>
        </div>
        <section className="rounded-3xl bg-white p-6 shadow-xl sm:p-10">
          <h1 className="text-2xl font-bold text-[#0a1931]">Reset your password</h1>
          <p className="mt-1 text-xs text-[#64748b]">Step {step} of 3</p>
          {msg && (
            <p
              className={`mt-4 rounded ${
                msg.ok ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
              } p-3 text-xs`}
            >
              {msg.text}
            </p>
          )}

          {step === 1 && (
            <form onSubmit={submitStep1} className="mt-6 space-y-5">
              <label className="block text-xs font-semibold text-[#0a1931]">
                Username
                <input className="field mt-2" maxLength={12} value={username} onChange={(e) => setUsername(e.target.value)} />
              </label>
              <label className="block text-xs font-semibold text-[#0a1931]">
                Phone Number
                <input
                  className="field mt-2"
                  type="tel"
                  inputMode="numeric"
                  maxLength={11}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </label>
              <label className="block text-xs font-semibold text-[#0a1931]">
                Personal Email
                <input
                  className="field mt-2"
                  type="email"
                  maxLength={120}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
              <button className="btn w-full" disabled={busy}>
                {busy ? (
                  <>
                    <Spinner />
                    Checking...
                  </>
                ) : (
                  "Send Code →"
                )}
              </button>
            </form>
          )}

          {step === 2 && (
            <>
              <p className="mt-4 text-[13px] text-[#64748b]">
                We sent a 6-digit code to <b>{sentTo}</b>. It expires in 10 minutes.
              </p>
              <form onSubmit={submitStep2} className="mt-5 space-y-5">
                <label className="block text-xs font-semibold text-[#0a1931]">
                  6-digit code
                  <input
                    className="field mt-2"
                    inputMode="numeric"
                    maxLength={6}
                    autoComplete="one-time-code"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  />
                </label>
                <button className="btn w-full" disabled={busy}>
                  {busy ? (
                    <>
                      <Spinner />
                      Verifying...
                    </>
                  ) : (
                    "Verify Code →"
                  )}
                </button>
              </form>
            </>
          )}

          {step === 3 && (
            <form onSubmit={submitStep3} className="mt-6 space-y-5">
              <label className="block text-xs font-semibold text-[#0a1931]">
                New Password
                <input className="field mt-2" type="password" minLength={6} value={p1} onChange={(e) => setP1(e.target.value)} />
              </label>
              <label className="block text-xs font-semibold text-[#0a1931]">
                Confirm New Password
                <input className="field mt-2" type="password" minLength={6} value={p2} onChange={(e) => setP2(e.target.value)} />
              </label>
              <button className="btn w-full" disabled={busy}>
                {busy ? (
                  <>
                    <Spinner />
                    Saving...
                  </>
                ) : (
                  "Save New Password →"
                )}
              </button>
            </form>
          )}

          <p className="mt-5 text-center text-xs">
            <button type="button" onClick={onBackToLogin} className="font-bold text-[#0a1931] underline">
              Back to Login
            </button>
          </p>
        </section>
      </main>
    </div>
  );
}

/* ================= SIGN IN / CREATE ACCOUNT ================= */
/**
 * Props:
 *   initialMode    - "login" | "signup" (default "login")
 *   onLoginSuccess - called with the logged-in user object (replaces go('/dashboard'))
 */
export default function AuthScreen({ initialMode = "login", onLoginSuccess }) {
  const [view, setView] = useState("auth"); // "auth" | "forgot"
  const [mode, setMode] = useState(initialMode);
  const create = mode === "signup";

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);

  const [error, setError] = useState(null); // { text } | { taken, suggestions } | { notFound }
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [unameStatus, setUnameStatus] = useState(null); // { kind, suggestions? }

  const switchMode = (m) => {
    setMode(m);
    setFullName("");
    setPhone("");
    setEmail("");
    setUsername("");
    setLoginIdentifier("");
    setPassword("");
    setShowPassword(false);
    setRemember(false);
    setError(null);
    setNotice("");
    setBusy(false);
    setUnameStatus(null);
  };

  /* live username availability check (debounced 500ms) */
  useEffect(() => {
    if (mode !== "signup") return undefined;
    setUnameStatus(null);
    if (!/^[a-z0-9_]{3,12}$/.test(username)) return undefined;
    let cancelled = false;
    const t = setTimeout(async () => {
      setUnameStatus({ kind: "checking" });
      const c = await uhApi({ action: "check", username });
      if (cancelled) return;
      if (c.error) return setUnameStatus(null);
      setUnameStatus(c.taken ? { kind: "taken", suggestions: c.suggestions || [] } : { kind: "available" });
    }, 500);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [username, mode]);

  const err = (text) => setError({ text });
  const pickSuggestion = (x) => {
    setUsername(x);
    setError(null);
  };

  const handleSignup = async () => {
    const name = fullName.trim();
    const ph = phone.trim();
    const uname = username.trim().toLowerCase();
    const em = email.trim().toLowerCase();
    if (!/^[a-zA-Z ]{3,}$/.test(name)) return err("Enter full name min 3 letters");
    if (!/^0\d{10}$/.test(ph)) return err("Use 11-digit number starting with 0");
    if (!/^[a-z0-9_]{3,12}$/.test(uname)) return err("Username must be 3-12 chars: letters, numbers or _ only");
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(em)) return err("Enter a valid personal email, e.g yourname@gmail.com");
    if (password.length < 6) return err("Password min 6 chars");
    const all = users();
    if (all.some((x) => String(x.username || "").toLowerCase() === uname)) {
      const c = await uhApi({ action: "check", username: uname });
      return setError({ taken: true, suggestions: c.suggestions });
    }
    if (all.some((x) => x.phone === ph)) return err("That phone number already has an account");

    setBusy(true);
    const reg = await uhApi({ action: "signup", fullName: name, username: uname, phone: ph, email: em, password });
    if (!reg.ok) {
      setBusy(false);
      if (reg.error === "username_taken") return setError({ taken: true, suggestions: reg.suggestions });
      if (reg.error === "email_taken") return err("That email already has an account. Please login instead.");
      if (reg.error === "phone_taken") return err("That phone number already has an account. Please login instead.");
      return err("Could not create your account. Please check your connection and try again.");
    }
    setTimeout(() => {
      const newUser = { fullName: name, username: uname, phone: ph, password, role: "student" };
      write("users", [...all, newUser]);
      ["currentUser", "isLoggedIn", "unieveryhelp_user", "assignments", "messages", "chats", "history"].forEach((k) =>
        localStorage.removeItem(k)
      );
      setError(null);
      setNotice("Account created successfully, please login");
      setTimeout(() => switchMode("login"), 900);
    }, 1500);
  };

  const handleLogin = async () => {
    const idRaw = loginIdentifier.trim();
    if (!idRaw) return err("Enter your username or phone number");
    if (!password) return err("Enter your password");
    const isPhone = /^\d+$/.test(idRaw) || /^0/.test(idRaw);
    const idLc = idRaw.toLowerCase();
    let found = users().find((x) => {
      const byPhone = x.phone === idRaw;
      const byUser = String(x.username || "").toLowerCase() === idLc;
      return (isPhone ? byPhone || byUser : byUser || byPhone) && x.password === password;
    });
    setBusy(true);
    if (!found) {
      const r = await uhApi({ action: "login", identifier: idRaw, password });
      if (r.ok && r.user) {
        found = { ...r.user, password };
        const rest = users().filter(
          (x) => String(x.username || "").toLowerCase() !== String(found.username).toLowerCase() && x.phone !== found.phone
        );
        write("users", [...rest, found]);
      } else {
        setBusy(false);
        if (r.error === "wrong_password") return err("Incorrect password. Please try again.");
        if (r.error === "not_found") {
          const local = users().some((x) => x.phone === idRaw || String(x.username || "").toLowerCase() === idLc);
          return local ? err("Incorrect password. Please try again.") : setError({ notFound: true });
        }
        return err("Could not sign in. Please check your connection and try again.");
      }
    }
    setTimeout(async () => {
      const u = { ...found };
      if (!u.role) u.role = "student";
      if (!u.username) u.username = genUsername(u);
      write("currentUser", u);
      write("isLoggedIn", true);
      write("lastActivity", Date.now());
      if (remember) write("rememberUntil", Date.now() + 30 * 864e5);
      else localStorage.removeItem("rememberUntil");
      await fetch("/api/demo-session", { method: "GET" });
      onLoginSuccess?.(u);
    }, 1500);
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (busy) return;
    return create ? handleSignup() : handleLogin();
  };

  if (view === "forgot") {
    return (
      <ForgotPassword
        onBackToLogin={() => {
          switchMode("login");
          setView("auth");
        }}
      />
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-5 py-10">
      <main className="w-full max-w-4xl">
        <div className="mb-6">
          <span className="inline-block cursor-default select-none" aria-label="Unieveryhelp.com">
            <Logo textNavy />
          </span>
        </div>
        <div className="grid overflow-hidden rounded-3xl bg-white shadow-xl md:grid-cols-[.9fr_1.1fr]">
          <aside className="hidden bg-[#0a1931] p-10 text-white md:block">
            <p className="text-xs font-bold tracking-widest text-[#ffd700]">{create ? "START HERE" : "WELCOME BACK"}</p>
            <h2 className="mt-5 text-3xl font-bold">
              {create ? "A little less academic admin." : "Pick up where you left off."}
            </h2>
            <p className="mt-4 text-sm text-white/60">
              Study guides, explanations and research help for students worldwide.
            </p>
          </aside>

          <section className="p-6 sm:p-10">
            {/* Sign In / Create Account tab toggle */}
            <div className="mb-6 grid grid-cols-2 gap-1 rounded-xl bg-[#f1f5f9] p-1" role="tablist">
              {[
                ["login", "Sign In"],
                ["signup", "Create Account"],
              ].map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => mode !== m && switchMode(m)}
                  className={`rounded-lg py-2 text-[13px] font-bold ${
                    mode === m ? "bg-white text-[#0a1931] shadow" : "text-[#64748b]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <h1 className="text-2xl font-bold text-[#0a1931]">{create ? "Create your account" : "Login"}</h1>

            <div>
              {notice && <p className="mt-4 rounded bg-emerald-50 p-3 text-xs text-emerald-700">{notice}</p>}
              {error && (
                <p className="mt-4 rounded bg-red-50 p-3 text-xs text-red-700">
                  {error.text}
                  {error.taken && (
                    <>
                      This username is taken, please choose another.
                      {error.suggestions && error.suggestions.length > 0 && " Available: "}
                      {(error.suggestions || []).map((x) => (
                        <button
                          key={x}
                          type="button"
                          onClick={() => pickSuggestion(x)}
                          className="ml-1 rounded bg-white px-2 py-0.5 font-bold text-[#0a1931] underline"
                        >
                          {x}
                        </button>
                      ))}
                    </>
                  )}
                  {error.notFound && (
                    <>
                      This account does not exist.{" "}
                      <button type="button" onClick={() => switchMode("signup")} className="font-bold underline">
                        Create a new account
                      </button>{" "}
                      to get started.
                    </>
                  )}
                </p>
              )}
            </div>

            <form onSubmit={onSubmit} className="mt-7 space-y-5">
              {create ? (
                <>
                  <label className="block text-xs font-semibold text-[#0a1931]">
                    Full Name
                    <input
                      className="field mt-2"
                      maxLength={80}
                      placeholder="e.g Emmanuel Divine"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value.replace(/[^a-zA-Z ]/g, "").slice(0, 80))}
                    />
                  </label>
                  <label className="block text-xs font-semibold text-[#0a1931]">
                    Phone Number
                    <input
                      className="field mt-2"
                      type="tel"
                      inputMode="numeric"
                      maxLength={11}
                      placeholder="e.g 08012345678"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 11))}
                    />
                  </label>
                  <label className="block text-xs font-semibold text-[#0a1931]">
                    Personal Email
                    <input
                      className="field mt-2"
                      type="email"
                      maxLength={120}
                      placeholder="e.g yourname@gmail.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                    <span className="mt-1 block text-[11px] font-normal text-[#94a3b8]">
                      Used to send your password reset code.
                    </span>
                  </label>
                  <label className="block text-xs font-semibold text-[#0a1931]">
                    Username
                    <input
                      className="field mt-2"
                      maxLength={12}
                      placeholder="e.g Emmacorn"
                      value={username}
                      onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 12))}
                    />
                    <span className="mt-1 block text-[11px] font-normal text-[#94a3b8]">
                      3-12 characters, letters/numbers/_ only.
                    </span>
                    <span
                      className={`mt-1 block text-[11px] font-semibold ${
                        unameStatus?.kind === "taken"
                          ? "text-red-600"
                          : unameStatus?.kind === "available"
                          ? "text-emerald-600"
                          : "text-[#94a3b8]"
                      }`}
                    >
                      {unameStatus?.kind === "checking" && "Checking…"}
                      {unameStatus?.kind === "available" && "Available"}
                      {unameStatus?.kind === "taken" && (
                        <>
                          Taken
                          {unameStatus.suggestions.length > 0 && " — try: "}
                          {unameStatus.suggestions.map((x) => (
                            <button
                              key={x}
                              type="button"
                              onClick={() => setUsername(x)}
                              className="ml-1 underline"
                            >
                              {x}
                            </button>
                          ))}
                        </>
                      )}
                    </span>
                  </label>
                </>
              ) : (
                <label className="block text-xs font-semibold text-[#0a1931]">
                  Username or Phone Number
                  <input
                    className="field mt-2"
                    maxLength={40}
                    placeholder="e.g Emmacorn"
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                  />
                </label>
              )}

              <label className="block text-xs font-semibold text-[#0a1931]">
                Password
                <span className="relative mt-2 block">
                  <input
                    className="field pr-12"
                    type={showPassword ? "text" : "password"}
                    minLength={6}
                    placeholder="••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#64748b]"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </span>
              </label>

              {!create && (
                <div className="flex items-center justify-between text-xs">
                  <label className="flex items-center gap-2 font-semibold text-[#0a1931]">
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-[#0a1931]"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                    />{" "}
                    Remember me
                  </label>
                  <button type="button" onClick={() => setView("forgot")} className="font-bold text-[#0a1931] underline">
                    Forgot password?
                  </button>
                </div>
              )}

              <button type="submit" disabled={busy} className="btn w-full">
                {busy ? (
                  <>
                    <Spinner />
                    {create ? "Creating account..." : "Signing in..."}
                  </>
                ) : (
                  `${create ? "Create Account" : "Login"} →`
                )}
              </button>
            </form>

            {!create && (
              <p className="mt-4 mx-auto max-w-[90%] text-center text-[13px] leading-5 text-[#64748b]">
                You will complete your school and department profile before your first order.
              </p>
            )}

            <p className="mt-5 text-center text-xs text-[#64748b]">
              <button
                type="button"
                onClick={() => switchMode(create ? "login" : "signup")}
                className="font-bold text-[#0a1931] underline"
              >
                {create ? "Already have an account? Login" : "Create Account"}
              </button>
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
