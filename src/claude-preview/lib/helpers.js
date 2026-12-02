import { read, write, genUsername } from "./storage";

export const WA = "2348000000000";

/* ---------- formatting ---------- */
export const money = (n) => (n == null ? "Staff quote" : "₦" + Number(n).toLocaleString("en-NG"));

export const timeAgo = (t) => {
  const s = Math.floor((Date.now() - t) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return m + " min ago";
  const h = Math.floor(m / 60);
  if (h < 24) return h + " hour" + (h > 1 ? "s" : "") + " ago";
  return Math.floor(h / 24) + " day(s) ago";
};

export const initialsOf = (n) =>
  String(n || "S")
    .trim()
    .split(/\s+/)
    .filter((w) => !/^(dr|mr|mrs|ms|engr|barr)\.?$/i.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase() || "S";

/* ---------- per-user helpers (keyed by phone) ---------- */
export const user = () => read("currentUser", null);
export const items = () => read("assignments", []);
export const uid = () => {
  const u = user() || read("unieveryhelp_user", null);
  return u?.phone || u?.phoneNumber || "guest";
};
export const getBal = () => {
  const u = user() || {};
  return Number(read("unieveryhelp_wallet", read("wallet_" + uid(), u.wallet || 0))) || 0;
};
export const getAvatar = () => read("avatar_" + uid(), null);
export const setAvatar = (v) => write("avatar_" + uid(), v);
export const notifs = () => read("notif_" + uid(), []);
export const unreadCount = () => notifs().filter((n) => !n.read).length;
export const markAllNotifsRead = () => write("notif_" + uid(), notifs().map((n) => ({ ...n, read: true })));
export const roleLabel = () =>
  ({ student: "Student", admin: "Admin", staff: "Staff" }[user()?.role || "student"] || "Student");
export const uname = () => {
  const u = user();
  return u ? u.username || genUsername(u) : "";
};
export const atName = () => "@" + uname();

/* ---------- theme ---------- */
export const getTheme = () => read("theme", "light");
export const effectiveDark = () => getTheme() === "dark";
export const applyTheme = () => {
  document.documentElement.setAttribute("data-theme", effectiveDark() ? "dark" : "light");
};
export const setTheme = (t) => {
  write("theme", t);
  applyTheme();
};

/* ---------- assignment phases ---------- */
export const trackLabel = (t) => (t === "cheap" ? "Cheap Text Work" : t === "technical" ? "Technical Work" : "Project");

export const deadlineDate = (a) =>
  a.deadline && a.createdAt ? new Date(new Date(a.createdAt).getTime() + Number(a.deadline) * 3600 * 1000) : null;

export const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "To be scheduled";

export const shortId = (a) => {
  const s = String(a?.id || "");
  return s.length > 8 ? "UH-" + s.replace(/^UH/i, "").slice(-6) : s;
};

/* returns {phase:0|1|2|3|4, percent} */
export function phaseOf(a) {
  const s = (a.status || "").toLowerCase();
  if (s === "ready" || s === "completed" || a.staffFile) return { phase: 4, percent: 100 };
  if (a.track === "project" && (a.price == null || a.price === undefined)) return { phase: 0, percent: 0 };
  if (!a.createdAt || !a.deadline) return { phase: 1, percent: 0 };
  const total = Number(a.deadline) * 3600 * 1000;
  const el = Date.now() - new Date(a.createdAt).getTime();
  let pct = Math.round((el / total) * 100);
  if (pct < 0) pct = 0;
  if (pct <= 20) return { phase: 1, percent: Math.min(pct, 20) };
  return { phase: pct >= 90 ? 3 : 2, percent: Math.min(pct, 90) };
}

/* ---------- file download ---------- */
export function downloadWork(id) {
  const a = items().find((x) => x.id === id);
  if (!a) return;
  if (a.staffFile) {
    const x = document.createElement("a");
    x.href = a.staffFile;
    x.download = a.staffFileName || (a.title || "assignment") + ".file";
    x.click();
    return;
  }
  const blob = new Blob(
    [`Completed work for: ${a.title}\nCourse: ${a.courseCode}\n\nThank you for using Unieveryhelp.com`],
    { type: "text/plain" }
  );
  const url = URL.createObjectURL(blob);
  const x = document.createElement("a");
  x.href = url;
  x.download = (a.title || "assignment").replace(/[^\w]+/g, "_") + ".txt";
  x.click();
  URL.revokeObjectURL(url);
}

/* ---------- pricing ---------- */
export const ranges = ["1–10", "11–20", "21–30", "31–40", "41–60", "61–90", "91+"];

export const prices = {
  cheap: {
    24: [1500, 2500, 3500, 4500, 5500, 7000, 9000],
    48: [1000, 1800, 2600, 3400, 4200, 5500, 7000],
    72: [600, 1000, 1600, 2200, 2800, 3800, 5000],
  },
  technical: {
    24: [3000, 5000, 7000, 9000, 11000, 14000, 18000],
    48: [2000, 3500, 5000, 6500, 8000, 10500, 13000],
    72: [1500, 2500, 3500, 4500, 5500, 7000, 9000],
  },
};

export const amount = (track, pages, hours) =>
  prices[track][hours][Math.min(Math.max(Number(pages) || 1, 1), 7) - 1];

export const fileSize = (b) =>
  b < 1024 ? b + " B" : b < 1048576 ? (b / 1024).toFixed(1) + " KB" : (b / 1048576).toFixed(1) + " MB";

/* ---------- wallet + notifications (writers) ---------- */
export const setBal = (v) => {
  const n = Number(v) || 0;
  write("unieveryhelp_wallet", n);
  write("wallet_" + uid(), n);
  const u = user();
  if (u) {
    const updated = { ...u, wallet: n };
    write("currentUser", updated);
    if (read("unieveryhelp_user", null)) write("unieveryhelp_user", updated);
  }
};

export const addNotif = (t) => {
  const n = notifs();
  n.unshift({ id: "n-" + Date.now(), text: t, time: Date.now(), read: false });
  write("notif_" + uid(), n);
};

/* ---------- staff (sub-admins) ---------- */
export function seedStaff() {
  if (read("sub-admins", null)) return;
  const now = Date.now(),
    min = 60000;
  write("sub-admins", [
    { id: "st-1", name: "Dr. Amaka Obi", title: "Nursing & Medical Specialist", rating: 4.9, reviews: 214, completed: 530, lastActive: now - 1 * min },
    { id: "st-2", name: "Engr. Tunde Bello", title: "Engineering & Technical Writer", rating: 4.8, reviews: 176, completed: 412, lastActive: now - 8 * min },
    { id: "st-3", name: "Mrs. Chioma Eze", title: "Accounting & Finance Expert", rating: 4.7, reviews: 143, completed: 355, lastActive: now - 20 * min },
    { id: "st-4", name: "Mr. David Okafor", title: "Computer Science & Coding", rating: 4.9, reviews: 198, completed: 489, lastActive: now - 3 * min },
    { id: "st-5", name: "Barr. Ngozi Umeh", title: "Law & Legal Research", rating: 4.6, reviews: 112, completed: 268, lastActive: now - 40 * min },
    { id: "st-6", name: "Mr. Samuel Ade", title: "Economics & Business Admin", rating: 4.8, reviews: 159, completed: 377, lastActive: now - 12 * min },
  ]);
}
export const staffList = () => read("sub-admins", []);

export const onlineState = (s) => {
  const m = (Date.now() - (s.lastActive || 0)) / 60000;
  if (m < 5) return { label: "Online now", dot: "#22c55e", badge: "text-[#16a34a]", online: true };
  if (m < 15) return { label: "Responds in ~15 min", dot: "#f59e0b", badge: "text-[#b45309]", online: false };
  if (m < 30) return { label: "Responds in ~30 min", dot: "#f59e0b", badge: "text-[#b45309]", online: false };
  return { label: "Active " + timeAgo(s.lastActive || Date.now()), dot: "#94a3b8", badge: "text-[#64748b]", online: false };
};

/* ---------- wallet account + notification settings ---------- */
export const getAcct = () => {
  let a = read("paga_" + uid(), null);
  if (!a) {
    a = "30" + (Math.random() < 0.5 ? "0" : "1") + String(Math.floor(Math.random() * 1e7)).padStart(7, "0");
    write("paga_" + uid(), a);
  }
  return a;
};
export const nSettings = () => read("nsettings_" + uid(), { assignments: true, messages: true, wallet: true });
export const setNSettings = (v) => write("nsettings_" + uid(), v);

/* ---------- misc stores ---------- */
export const SUPPORT_EMAIL = "support@unieveryhelp.com";
export const clock = (t) => new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
export const customCourses = () => read("customCourses", []);
export const addCustomCourse = (name) => {
  const list = customCourses();
  if (!list.some((c) => c.toLowerCase() === name.toLowerCase())) {
    list.push(name);
    write("customCourses", list);
    return true;
  }
  return false;
};
export const courseCount = (name) => {
  const q = name.toLowerCase();
  return items().filter((a) => ((a.courseCode || "") + " " + (a.title || "")).toLowerCase().includes(q)).length;
};
export const addActivity = (t) => {
  const a = read("admin_activity", []);
  a.unshift({ t, time: Date.now() });
  write("admin_activity", a.slice(0, 200));
};
export const addAdminLog = (u, reason) => {
  const a = read("adminLogs", []);
  a.unshift({ user: u, reason, date: new Date().toISOString() });
  write("adminLogs", a);
};
export const getUsers = () => read("users", []);
export function migrateUsernames() {
  const arr = getUsers();
  let ch = false;
  arr.forEach((u) => {
    if (!u.username) {
      u.username = genUsername(u);
      ch = true;
    }
  });
  if (ch) write("users", arr);
  const cu = user();
  if (cu && !cu.username) {
    cu.username = genUsername(cu);
    write("currentUser", cu);
  }
}

/* ---------- session ---------- */
export const INACT_MS = 25 * 60 * 1000;
export function guard() {
  const active = user() || read("unieveryhelp_user", null);
  if (active && !user()) write("currentUser", active);
  if (active && read("isLoggedIn", false) !== true) write("isLoggedIn", true);
  return !!active && read("isLoggedIn", false) === true;
}

/* ---------- auto-delete completed files after 5 days ---------- */
export function checkAndDeleteExpiredFiles() {
  const arr = read("assignments", []);
  let changed = false;
  arr.forEach((a) => {
    const isReady = String(a.status || "").toLowerCase() === "ready" || a.staffFile;
    if (!isReady) return;
    if (!a.readyAt) {
      a.readyAt = new Date().toISOString();
      changed = true;
    }
    const hasFile = a.staffFile || a.fileUrl || a.fileData || a.file;
    if (!hasFile || a.isExpired) return;
    const daysPassed = (Date.now() - new Date(a.readyAt).getTime()) / (1000 * 60 * 60 * 24);
    if (daysPassed >= 5) {
      a.staffFile = null;
      a.staffFileName = null;
      a.fileUrl = null;
      a.fileData = null;
      a.fileName = null;
      a.file = null;
      a.isExpired = true;
      changed = true;
      const n = read("notif_" + (a.owner || uid()), []);
      n.unshift({
        id: "n-" + Date.now() + Math.random(),
        text:
          'Your assignment file for "' +
          (a.title || "assignment") +
          '" has been auto-cleared after 5 days to manage storage. Contact support if you need it again.',
        time: Date.now(),
        read: false,
      });
      write("notif_" + (a.owner || uid()), n);
    }
  });
  if (changed) write("assignments", arr);
}
