import React, { useState } from "react";

const initialValues = {
  fullName: "", phone: "", username: "", email: "", identifier: "",
  password: "", remember: false, code: "", confirmPassword: "",
};

/**
 * Authentication and the original three-stage password recovery UI.
 * Every server-dependent step is delegated to onSubmit; no local account,
 * verification-code, or password state is persisted or fabricated.
 *
 * onSubmit receives one of:
 *   { mode: "login" | "signup", ...formValues }
 *   { mode: "forgot_start", username, phone, email }
 *   { mode: "forgot_verify", username, code }
 *   { mode: "forgot_reset", username, code, password }
 * The parent should resolve with { ok: true } or { ok: false, error?: string }.
 */
export default function AuthScreen({ mode = "login", onSubmit, onNavigate }) {
  const [values, setValues] = useState(initialValues);
  const [step, setStep] = useState(1);
  const [recoveryUsername, setRecoveryUsername] = useState("");
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const create = mode === "signup";
  const forgot = mode === "forgot";
  const set = (key, value) => setValues((current) => ({ ...current, [key]: value }));

  const invoke = async (payload) => {
    if (!onSubmit) {
      setError("This action is not connected yet. Connect the matching parent handler to continue.");
      return null;
    }
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await onSubmit(payload);
      if (!result || result.ok !== true) {
        setError(result?.error || "We could not complete that request. Please check your details and try again.");
        return null;
      }
      return result;
    } catch {
      setError("Could not connect. Please try again.");
      return null;
    } finally {
      setBusy(false);
    }
  };

  const submitAuth = async (event) => {
    event.preventDefault();
    if (create) {
      if (!/^[a-zA-Z ]{3,}$/.test(values.fullName.trim()) || !/^0\d{10}$/.test(values.phone) ||
          !/^[a-z0-9_]{3,12}$/i.test(values.username) || !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(values.email) || values.password.length < 6) {
        setError("Check your details: full name, 11-digit phone, username (3–12 characters), email, and password (6+ characters) are required.");
        return;
      }
    } else if (!values.identifier.trim() || !values.password) {
      setError("Enter your username or phone number and password.");
      return;
    }
    const result = await invoke({ ...values, mode });
    if (result?.ok) setNotice(create ? "Account request submitted." : "Login request submitted.");
  };

  const startRecovery = async (event) => {
    event.preventDefault();
    const username = values.username.trim().toLowerCase();
    const phone = values.phone.trim();
    const email = values.email.trim().toLowerCase();
    if (!username || !/^0\d{10}$/.test(phone) || !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) {
      setError("Please enter your username, 11-digit phone number, and personal email.");
      return;
    }
    const result = await invoke({ mode: "forgot_start", username, phone, email });
    if (result?.ok) {
      setRecoveryUsername(username);
      setRecoveryEmail(email);
      setStep(2);
    }
  };

  const verifyRecoveryCode = async (event) => {
    event.preventDefault();
    const code = values.code.replace(/\D/g, "").slice(0, 6);
    if (code.length !== 6) {
      setError("Enter the 6-digit code.");
      return;
    }
    const result = await invoke({ mode: "forgot_verify", username: recoveryUsername, code });
    if (result?.ok) setStep(3);
  };

  const resetPassword = async (event) => {
    event.preventDefault();
    if (values.password.length < 6) {
      setError("Password min 6 chars.");
      return;
    }
    if (values.password !== values.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    const result = await invoke({ mode: "forgot_reset", username: recoveryUsername, code: values.code, password: values.password });
    if (result?.ok) {
      setNotice("Password updated. Please login with your new password.");
      setTimeout(() => onNavigate?.("login"), 1200);
    }
  };

  const input = (key, placeholder, type = "text", props = {}) => (
    <input
      required
      className="field"
      type={type}
      placeholder={placeholder}
      value={values[key]}
      onChange={(event) => set(key, event.target.value)}
      {...props}
    />
  );

  const heading = forgot ? "Reset your password" : create ? "Create Account" : "Welcome Back";
  const subheading = forgot ? `Step ${step} of 3` : create ? "Join Unieveryhelp.com" : "Sign in to your student portal";
  const buttonClass = "btn w-full disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f8fafc] px-4 py-12">
      <section className="w-full max-w-md rounded-3xl border border-[#e2e8f0] bg-white p-7 shadow-sm sm:p-9">
        <div className="mb-6 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[#ffd700] text-xl font-black text-[#0a1931]">U</div>
          <h1 className="mt-4 text-[24px] font-extrabold text-[#0a1931]">{heading}</h1>
          <p className="mt-1 text-[13px] text-[#64748b]">{subheading}</p>
        </div>

        {forgot && (
          <div className="mb-5 flex items-center gap-2" aria-label={`Recovery step ${step} of 3`}>
            {[1, 2, 3].map((item) => <span key={item} className={`h-1.5 flex-1 rounded-full ${item <= step ? "bg-[#ffd700]" : "bg-[#e2e8f0]"}`} />)}
          </div>
        )}

        <form onSubmit={forgot ? (step === 1 ? startRecovery : step === 2 ? verifyRecoveryCode : resetPassword) : submitAuth} className="space-y-3">
          {create && <>
            {input("fullName", "Full Name", "text", { maxLength: 80 })}
            {input("phone", "Phone Number", "tel", { inputMode: "numeric", maxLength: 11 })}
            {input("email", "Personal Email", "email", { maxLength: 120 })}
            {input("username", "Username", "text", { maxLength: 12 })}
            <p className="-mt-1 text-[11px] text-[#94a3b8]">Username: 3–12 characters, letters, numbers, or underscore.</p>
          </>}

          {forgot && step === 1 && <>
            {input("username", "Username", "text", { maxLength: 12, autoComplete: "username" })}
            {input("phone", "Phone Number", "tel", { inputMode: "numeric", maxLength: 11 })}
            {input("email", "Personal Email", "email", { maxLength: 120 })}
          </>}

          {forgot && step === 2 && <>
            <p className="text-[13px] leading-6 text-[#64748b]">We sent a 6-digit code to <b className="text-[#0a1931]">{recoveryEmail}</b>. It expires in 10 minutes.</p>
            {input("code", "6-digit code", "text", { inputMode: "numeric", maxLength: 6, autoComplete: "one-time-code", onChange: (event) => set("code", event.target.value.replace(/\D/g, "").slice(0, 6)) })}
          </>}

          {forgot && step === 3 && <>
            {input("password", "New Password", "password", { minLength: 6, autoComplete: "new-password" })}
            {input("confirmPassword", "Confirm New Password", "password", { minLength: 6, autoComplete: "new-password" })}
          </>}

          {!create && !forgot && input("identifier", "Username or Phone Number", "text", { maxLength: 40, autoComplete: "username" })}
          {!forgot && <div className="relative">
            {input("password", "Password", showPassword ? "text" : "password", { minLength: 6, autoComplete: create ? "new-password" : "current-password" })}
            <button type="button" onClick={() => setShowPassword((shown) => !shown)} className="absolute right-3 top-3 text-[12px] font-semibold text-[#64748b]">{showPassword ? "Hide" : "Show"}</button>
          </div>}
          {!create && !forgot && <label className="flex items-center gap-2 text-[12px] text-[#64748b]"><input type="checkbox" checked={values.remember} onChange={(event) => set("remember", event.target.checked)} />Remember me</label>}

          {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-[12px] text-red-700">{error}</p>}
          {notice && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-[12px] text-emerald-700">{notice}</p>}

          <button className={buttonClass} type="submit" disabled={busy}>
            {busy ? "Please wait…" : forgot ? (step === 1 ? "Send Code →" : step === 2 ? "Verify Code →" : "Save New Password →") : create ? "Create Account →" : "Login →"}
          </button>
        </form>

        <div className="mt-5 flex flex-wrap justify-center gap-x-3 gap-y-2 text-[12px] text-[#64748b]">
          {!create && !forgot && <button onClick={() => onNavigate?.("forgot")} className="font-semibold text-[#0a1931] underline">Forgot password?</button>}
          {forgot && step > 1 && <button type="button" onClick={() => { setStep((current) => current - 1); setError(""); setNotice(""); }} className="font-semibold text-[#0a1931] underline">← Previous step</button>}
          {create ? <button onClick={() => onNavigate?.("login")}>Already have an account? <b>Login</b></button> : !forgot && <button onClick={() => onNavigate?.("signup")}>Create account</button>}
          <button onClick={() => onNavigate?.("home")} className="basis-full pt-2">← Back to home</button>
        </div>
      </section>
    </main>
  );
}
