import { useState } from "react";
import { Icon } from "./ui";
import AppShell from "./AppShell";
import useLoading from "../lib/useLoading";
import { read, write, users } from "../lib/storage";
import {
  user,
  getTheme,
  setTheme,
  addNotif,
  nSettings,
  setNSettings,
  addAdminLog,
} from "../lib/helpers";

const inp =
  "h-[52px] w-full rounded-xl border-[1.5px] border-[#e2e8f0] bg-[#f8fafc] px-4 text-[14px] text-[#0a1931] focus:border-[#0a1931] focus:outline-none";

const THEME_OPTS = [
  ["light", "Light", "sun"],
  ["dark", "Dark", "moon"],
  ["system", "Use Device", "monitor"],
];

function Spin({ children }) {
  return (
    <>
      <span className="spinner"></span>
      {children}
    </>
  );
}

function Toggle({ on, label, onClick }) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-[14px] text-[#0a1931]">{label}</span>
      <button
        type="button"
        onClick={onClick}
        className={`relative h-7 w-12 flex-none rounded-full transition ${on ? "bg-[#22c55e]" : "bg-[#cbd5e1]"}`}
      >
        <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${on ? "left-6" : "left-1"}`}></span>
      </button>
    </div>
  );
}

/**
 * Props:
 *   onLogout        - sidebar "Log out"
 *   toast           - (text) => void
 *   onAccountDeleted - called after the account is removed (root navigates to "/")
 *   resetInactivity - restarts the inactivity timer (used after saving academic info)
 */
export default function Settings({ onLogout, toast, onAccountDeleted, resetInactivity }) {
  const [, bump] = useState(0);
  const rerender = () => bump((n) => n + 1);
  const [loading, withLoading] = useLoading();
  const u = user() || {};
  const ns = nSettings();

  /* profile */
  const [pfName, setPfName] = useState(u.fullName || "");
  const [pfPhone, setPfPhone] = useState(u.phone || "");
  /* password */
  const [pwOld, setPwOld] = useState("");
  const [pwNew, setPwNew] = useState("");
  const [pwConfirm, setPwConfirm] = useState("");
  const [pwMsg, setPwMsg] = useState(null); // { text, ok }
  /* academic */
  const [acSchool, setAcSchool] = useState(u.schoolName || "");
  const [acDept, setAcDept] = useState(u.department || "");
  const [acLevel, setAcLevel] = useState(u.level || "");
  const [acMatric, setAcMatric] = useState(u.matricNo || "");
  /* delete account */
  const [delOpen, setDelOpen] = useState(false);
  const [delReason, setDelReason] = useState("");
  const [delBusy, setDelBusy] = useState(false);
  const [delDone, setDelDone] = useState(false);

  const saveProfile = (e) => {
    e.preventDefault();
    const name = pfName.trim(),
      phone = pfPhone.trim();
    if (name.length < 3) return toast("Enter a valid name");
    if (!/^0\d{10}$/.test(phone)) return toast("Enter 11-digit phone starting with 0");
    withLoading("profile", () => {
      const cur = user();
      write("users", users().map((x) => (x.phone === cur.phone ? { ...x, fullName: name, phone } : x)));
      write("currentUser", { ...cur, fullName: name, phone });
      addNotif("Profile updated successfully");
      toast("Profile updated");
      rerender();
    });
  };

  const saveAcademic = (e) => {
    e.preventDefault();
    const schoolName = acSchool.trim(),
      department = acDept.trim(),
      level = acLevel.trim(),
      matricNo = acMatric.trim();
    if (!schoolName || !department || !level) return toast("School, department and level are required");
    withLoading("acad", () => {
      const cur = user();
      const patch = { schoolName, school: schoolName, department, level, matricNo, matricNumber: matricNo, profileCompleted: true };
      const updatedUser = { ...cur, ...patch };
      write("users", users().map((x) => (x.phone === cur.phone ? { ...x, ...patch } : x)));
      write("currentUser", updatedUser);
      write("unieveryhelp_user", updatedUser);
      write("isLoggedIn", true);
      write("lastActivity", Date.now());
      resetInactivity?.();
      addNotif("Academic info updated successfully");
      toast("Profile updated");
      rerender();
    });
  };

  const pickTheme = (v) => {
    setTheme(v);
    addNotif("Theme changed to " + (v === "system" ? "device theme" : v) + ".");
    toast("Theme applied");
    rerender();
  };

  const toggleNS = (key) => {
    const s = nSettings();
    s[key] = !s[key];
    setNSettings(s);
    toast("Preference saved");
    rerender();
  };

  const changePassword = (e) => {
    e.preventDefault();
    const cur = user();
    const err = (t) => setPwMsg({ text: t, ok: false });
    if (pwOld !== cur.password) return err("Old password is incorrect");
    if (pwNew.length < 6) return err("New password must be at least 6 characters");
    if (pwNew !== pwConfirm) return err("New passwords do not match");
    withLoading("pw", () => {
      write("users", users().map((x) => (x.phone === cur.phone ? { ...x, password: pwNew } : x)));
      write("currentUser", { ...cur, password: pwNew });
      setPwOld("");
      setPwNew("");
      setPwConfirm("");
      setPwMsg({ text: "Password updated", ok: true });
      addNotif("Your password was changed successfully");
      toast("Password changed");
    });
  };

  const confirmDelete = () => {
    const reason = delReason.trim();
    if (!reason) return;
    const cur = user();
    setDelBusy(true);
    setTimeout(() => {
      setDelBusy(false);
      addAdminLog(
        { fullName: cur.fullName, phone: cur.phone, schoolName: cur.schoolName || "", department: cur.department || "" },
        reason
      );
      write("users", users().filter((x) => x.phone !== cur.phone));
      ["wallet_", "paga_", "avatar_", "notif_", "nsettings_"].forEach((p) => localStorage.removeItem(p + cur.phone));
      const deleteId = String(cur.username || cur.id || cur.email || cur.phone || "").trim();
      if (deleteId) {
        localStorage.removeItem(`unieveryhelp_draft_${deleteId}`);
        localStorage.removeItem(`unieveryhelp_pending_${deleteId}`);
      }
      setDelDone(true);
      toast("Account successfully deleted");
      setTimeout(() => {
        ["currentUser", "isLoggedIn", "lastActivity", "rememberUntil"].forEach((k) => localStorage.removeItem(k));
        setDelOpen(false);
        onAccountDeleted?.();
      }, 2000);
    }, 3000);
  };

  const card = "rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-6";

  return (
    <AppShell currentPath="/settings" onLogout={onLogout} toast={toast}>
      <h1 className="text-[26px] font-extrabold text-[#0a1931]">Settings</h1>
      <p className="mt-1 text-[14px] text-[#64748b]">Your profile control room.</p>
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <div className={card}>
          <div className="text-[15px] font-bold text-[#0a1931]">Edit Profile</div>
          <form onSubmit={saveProfile} className="mt-4 space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-semibold text-[#0a1931]">Full Name</span>
              <input className={inp} value={pfName} onChange={(e) => setPfName(e.target.value)} maxLength={80} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-semibold text-[#0a1931]">Phone Number</span>
              <input className={inp} value={pfPhone} onChange={(e) => setPfPhone(e.target.value)} inputMode="numeric" maxLength={11} />
            </label>
            <button className="btn w-full" type="submit" disabled={loading === "profile"}>
              {loading === "profile" ? <Spin>Saving...</Spin> : "Save Changes"}
            </button>
          </form>
        </div>

        <div className={card}>
          <div className="text-[15px] font-bold text-[#0a1931]">Change Password</div>
          <form onSubmit={changePassword} className="mt-4 space-y-4">
            <input type="password" className={inp} placeholder="Old password" value={pwOld} onChange={(e) => setPwOld(e.target.value)} />
            <input type="password" className={inp} placeholder="New password (min 6)" value={pwNew} onChange={(e) => setPwNew(e.target.value)} />
            <input type="password" className={inp} placeholder="Confirm new password" value={pwConfirm} onChange={(e) => setPwConfirm(e.target.value)} />
            <div>
              {pwMsg && (
                <p className={`rounded p-2 text-[12px] ${pwMsg.ok ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>{pwMsg.text}</p>
              )}
            </div>
            <button className="btn w-full" type="submit" disabled={loading === "pw"}>
              {loading === "pw" ? <Spin>Updating...</Spin> : "Update Password"}
            </button>
          </form>
        </div>

        <div className={card}>
          <div className="text-[15px] font-bold text-[#0a1931]">Academic Info</div>
          <p className="mt-1 text-[13px] text-[#64748b]">Used for your orders. Kept on file for our team.</p>
          <form onSubmit={saveAcademic} className="mt-4 space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-semibold text-[#0a1931]">University / School Name</span>
              <input className={inp} value={acSchool} onChange={(e) => setAcSchool(e.target.value)} maxLength={90} placeholder="e.g University of Lagos" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-semibold text-[#0a1931]">Department</span>
              <input className={inp} value={acDept} onChange={(e) => setAcDept(e.target.value)} maxLength={70} placeholder="e.g Computer Science" />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-[13px] font-semibold text-[#0a1931]">Level</span>
                <input className={inp} value={acLevel} onChange={(e) => setAcLevel(e.target.value)} maxLength={20} placeholder="e.g 200 Level" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[13px] font-semibold text-[#0a1931]">
                  Matric Number <span className="font-normal text-[#94a3b8]">(optional)</span>
                </span>
                <input className={inp} value={acMatric} onChange={(e) => setAcMatric(e.target.value)} maxLength={30} placeholder="e.g CSC/2021/001" />
              </label>
            </div>
            <button className="btn w-full" type="submit" disabled={loading === "acad"}>
              {loading === "acad" ? <Spin>Saving...</Spin> : "Save Academic Info"}
            </button>
          </form>
        </div>

        <div className={card}>
          <div className="text-[15px] font-bold text-[#0a1931]">Appearance</div>
          <p className="mt-1 text-[13px] text-[#64748b]">Choose how Unieveryhelp looks on this device.</p>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {THEME_OPTS.map(([val, label, icon]) => {
              const on = getTheme() === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => pickTheme(val)}
                  className={`flex flex-col items-center gap-2 rounded-xl border-[1.5px] px-2 py-4 text-[13px] font-semibold ${
                    on ? "border-[#0a1931] bg-[#fff8dc] text-[#0a1931]" : "border-[#e2e8f0] text-[#64748b]"
                  }`}
                >
                  <Icon name={icon} className="w-5 h-5" />
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className={card}>
          <div className="text-[15px] font-bold text-[#0a1931]">Notification Settings</div>
          <div className="mt-3 divide-y divide-[#eef2f7]">
            <Toggle on={ns.assignments} label="Assignment updates" onClick={() => toggleNS("assignments")} />
            <Toggle on={ns.messages} label="New message from staff" onClick={() => toggleNS("messages")} />
            <Toggle on={ns.wallet} label="Wallet alerts" onClick={() => toggleNS("wallet")} />
          </div>
        </div>

        <div className={card}>
          <div className="text-[15px] font-bold text-[#0a1931]">Danger Zone</div>
          <p className="mt-2 text-[13px] leading-6 text-[#64748b]">
            Deleting your account removes your profile, wallet and assignments from this device permanently.
          </p>
          <button
            onClick={() => {
              setDelReason("");
              setDelOpen(true);
            }}
            className="mt-4 text-[13px] font-bold text-red-600 underline"
          >
            Delete my account
          </button>
        </div>
      </div>

      {delOpen && (
        <div
          className="fixed inset-0 z-[90] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
          onClick={(e) => e.target === e.currentTarget && !delBusy && !delDone && setDelOpen(false)}
        >
          <div className="w-full max-w-md rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl msg-in">
            {delDone ? (
              <div className="flex flex-col items-center py-4 text-center">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-green-100 text-green-600">
                  <Icon name="check" className="w-8 h-8" />
                </span>
                <h3 className="mt-4 text-[18px] font-extrabold text-[#0a1931]">Account successfully deleted</h3>
                <p className="mt-2 text-[13px] text-[#64748b]">Redirecting you to the homepage...</p>
              </div>
            ) : (
              <>
                <h3 className="text-[18px] font-extrabold text-[#0a1931]">Are you sure you want to delete your account?</h3>
                <p className="mt-2 text-[13px] leading-6 text-[#475569]">
                  This cannot be undone. Your profile, wallet balance and assignments on this device will be permanently removed.
                </p>
                <label className="mt-4 block text-[13px] font-semibold text-[#0a1931]">
                  Please tell us why you are leaving <span className="text-red-600">(required)</span>
                  <textarea
                    rows={3}
                    value={delReason}
                    onChange={(e) => setDelReason(e.target.value)}
                    className="mt-2 w-full rounded-xl border-[1.5px] border-[#e2e8f0] bg-[#f8fafc] p-3 text-[14px] leading-6 text-[#0a1931] focus:border-[#0a1931] focus:outline-none"
                    placeholder="Your feedback helps us improve..."
                  />
                </label>
                <div className="mt-5 flex gap-3">
                  <button
                    onClick={() => setDelOpen(false)}
                    disabled={delBusy}
                    className="flex-1 rounded-xl border-[1.5px] border-[#e2e8f0] py-3 text-[14px] font-bold text-[#0a1931]"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmDelete}
                    disabled={!delReason.trim().length || delBusy}
                    className={`flex-1 rounded-xl bg-red-600 py-3 text-[14px] font-bold text-white ${
                      !delReason.trim().length && !delBusy ? "opacity-50" : ""
                    }`}
                  >
                    {delBusy ? <Spin>Deleting account...</Spin> : "Delete Account"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
