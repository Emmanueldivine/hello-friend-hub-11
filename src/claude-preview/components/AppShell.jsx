import { useEffect, useReducer, useRef, useState } from "react";
import { Icon, Logo } from "./ui";
import { Link, useNavigate } from "./Nav";
import { read } from "../lib/storage";
import {
  WA,
  money,
  timeAgo,
  getBal,
  getAvatar,
  setAvatar,
  notifs,
  unreadCount,
  markAllNotifsRead,
  roleLabel,
  uname,
  atName,
  user,
  uid,
  effectiveDark,
  setTheme,
} from "../lib/helpers";

const MENU = [
  ["/dashboard", "Dashboard", "dashboard"],
  ["/my-assignments", "My Assignments", "file"],
  ["/wallet", "Wallet", "wallet"],
  ["/notifications", "Notifications", "bell"],
  ["/messages", "Messages", "message"],
  ["/courses", "Courses", "book"],
  ["SEP"],
  ["/settings", "Settings", "settings"],
  ["/project-support", "Help & Support", "help"],
];

function Avatar({ size = "h-9 w-9" }) {
  const img = getAvatar();
  const letter = (uname()[0] || "S").toUpperCase();
  return img ? (
    <img src={img} alt="Profile photo" className={`${size} rounded-full object-cover`} />
  ) : (
    <span className={`${size} grid place-items-center rounded-full text-[14px] font-bold text-white`} style={{ background: "#001233" }}>
      {letter}
    </span>
  );
}

/* right-side minimized panel (dashboard + laptop/iPad only) */
export function RightPanel({ toast }) {
  const bal = getBal();
  const list = notifs().slice(0, 3);
  const uc = unreadCount();
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-5">
        <div className="text-[15px] font-bold text-[#0a1931]">Wallet Balance</div>
        <div className="mt-1 text-[30px] font-extrabold text-[#0a1931]">{money(bal)}</div>
        <div className="mt-4 flex gap-3">
          <Link to="/wallet" className="flex-1 rounded-xl bg-[#ffd700] px-4 py-3 text-center text-[14px] font-bold text-[#0a1931]">
            Top Up
          </Link>
          <button
            onClick={() => toast("Withdraw is not available in test mode")}
            className="flex-1 rounded-xl border-[1.5px] border-[#e2e8f0] px-4 py-3 text-[14px] font-bold text-[#0a1931]"
          >
            Withdraw
          </button>
        </div>
        <div className="mt-3 text-[12px] text-[#94a3b8]">Available for payments</div>
      </div>
      <div className="rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-5">
        <div className="flex items-center justify-between">
          <div className="text-[15px] font-bold text-[#0a1931]">Notifications</div>
          {uc > 0 && (
            <span className="rounded-full bg-[#fff8dc] px-2 py-1 text-[11px] font-bold text-[#0a1931]">{uc} new</span>
          )}
        </div>
        <div className="mt-4 space-y-4">
          {list.length ? (
            list.map((n) => (
              <div key={n.id} className="flex gap-3">
                <span className="mt-[6px] h-2 w-2 flex-none rounded-full bg-[#3b82f6]"></span>
                <div>
                  <div className="text-[13px] font-semibold leading-5 text-[#0a1931]">{n.text}</div>
                  <div className="text-[12px] text-[#94a3b8]">{timeAgo(n.time)}</div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-[13px] text-[#94a3b8]">No notifications yet.</div>
          )}
        </div>
      </div>
      <a href={`https://wa.me/${WA}`} target="_blank" className="block rounded-2xl bg-[#22c55e] p-4 text-white hover:bg-[#16a34a]">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-white/20">
            <Icon name="message" className="w-5 h-5" />
          </span>
          <div>
            <div className="text-[14px] font-bold">Chat with Support on WhatsApp</div>
            <div className="text-[12px] text-white/80">We typically reply in minutes</div>
          </div>
        </div>
      </a>
      <div className="text-center text-[12px] text-[#64748b]">
        Support is online now <span className="ml-1 inline-block h-2 w-2 rounded-full bg-[#22c55e]"></span>
      </div>
    </div>
  );
}

/**
 * Shared page frame (sidebar + header + main).
 * Props:
 *   currentPath  - e.g. "/dashboard" (replaces location.hash)
 *   onLogout     - called by the "Log out" button
 *   toast        - (text) => void
 *   dashboard    - true → main header (search, theme, bell, profile); false → inner header with back button
 *   rightPanel   - show the right-hand panel on laptop+ screens
 *   panel        - optional custom panel node (defaults to <RightPanel/>)
 *   title, breadcrumb, back, headerRight - inner header options
 */
export default function AppShell({
  currentPath,
  onLogout,
  toast,
  dashboard = false,
  rightPanel = false,
  panel,
  title = "",
  breadcrumb,
  back,
  headerRight,
  children,
}) {
  const navigate = useNavigate();
  const [, refresh] = useReducer((x) => x + 1, 0);
  const [sideOpen, setSideOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const fileImage = useRef(null);
  const fileSelfie = useRef(null);

  /* any outside click closes the dropdowns */
  useEffect(() => {
    if (!notifOpen && !profileOpen) return undefined;
    const close = () => {
      setNotifOpen(false);
      setProfileOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [notifOpen, profileOpen]);

  const cur = "#" + currentPath;
  const isA = (href) => cur === href || cur.startsWith(href + "/");
  const uc = unreadCount();
  const nl = notifs();
  const phone = user()?.phone || user()?.phoneNumber || read("phone", "");

  const readImg = (inp) => {
    const f = inp.files && inp.files[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) return toast("Please choose an image");
    const r = new FileReader();
    r.onload = () => {
      setAvatar(r.result);
      refresh();
      toast("Profile photo updated");
    };
    r.readAsDataURL(f);
  };

  const mainInner = rightPanel ? (
    <div className="grid gap-6 md:grid-cols-[1fr_340px]">
      <div className="min-w-0">{children}</div>
      <aside className="hidden md:block">{panel || <RightPanel toast={toast} />}</aside>
    </div>
  ) : (
    children
  );

  const mainHeader = (
    <header
      id="main-header"
      className="fixed left-0 right-0 top-0 z-50 flex h-14 items-center justify-between gap-3 border-b border-[#e2e8f0] bg-white px-4 md:left-[280px] md:h-16"
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button onClick={() => setSideOpen(true)} className="md:hidden text-[#0a1931]">
          <Icon name="menu" className="w-6 h-6" />
        </button>
        <span className="truncate text-[16px] font-bold text-[#0a1931] md:hidden">UH</span>
        <span className="hidden text-[18px] font-extrabold text-[#0a1931] md:block">Unieveryhelp</span>
      </div>
      <div className="hidden md:flex md:flex-1 md:justify-center md:px-6">
        <div className="relative w-full max-w-xl">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#9aa8bc]">
            <Icon name="search" className="w-[18px] h-[18px]" />
          </span>
          <input
            className="h-11 w-full rounded-xl border-[1.5px] border-[#e2e8f0] bg-[#f8fafc] pl-11 pr-4 text-[14px] text-[#0a1931] placeholder:text-[#9aa8bc] focus:border-[#0a1931] focus:outline-none"
            placeholder="Search assignments, courses..."
          />
        </div>
      </div>
      <div className="relative flex min-w-0 items-center gap-3">
        <button
          aria-label="Toggle dark mode"
          onClick={() => {
            setTheme(effectiveDark() ? "light" : "dark");
            refresh();
          }}
          className="flex-none text-[#64748b] hover:text-[#0a1931]"
        >
          <Icon name={effectiveDark() ? "sun" : "moon"} className="w-5 h-5" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            setProfileOpen(false);
            setNotifOpen((v) => !v);
          }}
          className="relative flex-none text-[#64748b] hover:text-[#0a1931]"
        >
          <Icon name="bell" className="w-5 h-5" />
          {uc > 0 && (
            <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#ffd700] px-1 text-[10px] font-bold text-[#0a1931]">
              {uc}
            </span>
          )}
        </button>
        <div
          onClick={(e) => e.stopPropagation()}
          className={`${notifOpen ? "" : "hidden "}absolute right-0 top-14 z-40 w-[300px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white shadow-xl`}
        >
          <div className="flex items-center justify-between border-b border-[#eef2f7] px-4 py-3">
            <span className="text-[14px] font-bold text-[#0a1931]">Notifications</span>
            {uc > 0 && (
              <button
                onClick={() => {
                  markAllNotifsRead();
                  refresh();
                }}
                className="text-[12px] font-semibold text-[#0f5ed7]"
              >
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-[340px] overflow-y-auto">
            {nl.length ? (
              nl.slice(0, 8).map((n) => (
                <div key={n.id} className="flex gap-3 border-b border-[#f1f5f9] px-4 py-3">
                  <span className={`mt-[6px] h-2 w-2 flex-none rounded-full ${n.read ? "bg-[#cbd5e1]" : "bg-[#3b82f6]"}`}></span>
                  <div className="min-w-0">
                    <div className="text-[13px] font-medium leading-5 text-[#0a1931]">{n.text}</div>
                    <div className="text-[11px] text-[#94a3b8]">{timeAgo(n.time)}</div>
                  </div>
                </div>
              ))
            ) : (
              <div className="px-4 py-8 text-center text-[13px] text-[#94a3b8]">No notifications yet.</div>
            )}
          </div>
          <Link
            to="/notifications"
            className="block border-t border-[#eef2f7] py-3 text-center text-[13px] font-bold text-[#0a1931] hover:bg-[#f8fafc]"
          >
            View all
          </Link>
        </div>
        <button onClick={() => navigate("/settings")} className="hidden flex-none md:inline-flex text-[#64748b] hover:text-[#0a1931]">
          <Icon name="settings" className="w-5 h-5" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            setNotifOpen(false);
            setProfileOpen((v) => !v);
          }}
          className="flex min-w-0 items-center gap-2"
        >
          <span className="min-w-0 text-right leading-tight">
            <span className="block max-w-[110px] truncate text-[14px] font-bold text-[#0a1931]">{atName()}</span>
            <span className="flex items-center justify-end gap-1 text-[12px] text-[#64748b]">
              {roleLabel()} <Icon name="chevron" className="w-3 h-3" />
            </span>
          </span>
          <Avatar />
        </button>
        <div
          onClick={(e) => e.stopPropagation()}
          className={`${profileOpen ? "" : "hidden "}absolute right-0 top-14 z-40 w-60 rounded-xl border border-[#e2e8f0] bg-white p-2 shadow-lg`}
        >
          <div className="px-3 py-2 text-[12px] text-[#94a3b8]">Profile Photo</div>
          <button
            onClick={() => fileImage.current.click()}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[14px] font-semibold text-[#0a1931] hover:bg-[#f1f5f9]"
          >
            <Icon name="upload" className="w-4 h-4" />
            Upload Image
          </button>
          <button
            onClick={() => fileSelfie.current.click()}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[14px] font-semibold text-[#0a1931] hover:bg-[#f1f5f9]"
          >
            <Icon name="camera" className="w-4 h-4" />
            Take a Selfie / Snap Picture
          </button>
          {getAvatar() && (
            <button
              onClick={() => {
                localStorage.removeItem("avatar_" + uid());
                refresh();
                toast("Photo removed");
              }}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[14px] font-semibold text-red-600 hover:bg-red-50"
            >
              Remove Photo
            </button>
          )}
        </div>
        <input ref={fileImage} type="file" accept="image/*" className="hidden" onChange={(e) => readImg(e.target)} />
        <input ref={fileSelfie} type="file" accept="image/*" capture="user" className="hidden" onChange={(e) => readImg(e.target)} />
      </div>
    </header>
  );

  const innerHeader = (
    <header
      id="inner-header"
      className="fixed left-0 right-0 top-0 z-50 flex h-14 items-center gap-3 border-b border-[#e2e8f0] bg-white px-3 md:left-[280px] md:h-16"
    >
      <button
        onClick={() => navigate(back || "/dashboard")}
        className="grid h-10 w-10 flex-none place-items-center rounded-full text-[#0a1931] hover:bg-[#f1f5f9]"
        aria-label="Go back"
      >
        <Icon name="back" className="w-5 h-5" />
      </button>
      <div className="flex min-w-0 flex-1 flex-col justify-center">
        {breadcrumb && <span className="truncate text-[11px] text-[#94a3b8] leading-tight">{breadcrumb}</span>}
        <h1 className="truncate text-[17px] font-extrabold leading-tight text-[#0a1931]">{title}</h1>
      </div>
      {headerRight}
    </header>
  );

  return (
    <>
      <div
        onClick={() => setSideOpen(false)}
        className={`fixed inset-0 z-30 ${sideOpen ? "" : "hidden "}bg-black/50 md:hidden`}
      ></div>
      <aside
        className={`fixed bottom-0 left-0 top-14 z-50 w-[280px] max-w-[85vw] ${
          sideOpen ? "" : "-translate-x-full "
        }overflow-y-auto bg-[#0a1931] p-6 text-white transition-transform md:top-16 md:translate-x-0`}
      >
        <div className="flex items-center justify-between">
          <span className="cursor-default select-none">
            <Logo />
          </span>
          <button onClick={() => setSideOpen(false)} className="md:hidden text-2xl leading-none">
            ×
          </button>
        </div>
        <nav className="mt-8 space-y-1">
          {MENU.map((m, i) => {
            if (m[0] === "SEP") return <div key={i} className="my-3 border-t border-white/10"></div>;
            const [h, l, ic] = m;
            const on = isA("#" + h);
            return (
              <Link
                key={h}
                to={h}
                onClick={() => setSideOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-[14px] text-[14px] ${
                  on ? "bg-[#ffd700] text-[#0a1931] font-extrabold" : "text-white/60 font-semibold hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon name={ic} className="w-[18px] h-[18px] flex-none" />
                <span>{l}</span>
                {h === "/notifications" && uc > 0 && (
                  <span className="ml-auto rounded-full bg-[#ffd700] px-2 py-[2px] text-[11px] font-bold text-[#0a1931]">{uc}</span>
                )}
              </Link>
            );
          })}
        </nav>
        <button
          onClick={onLogout}
          className="mt-3 flex w-full items-center gap-3 rounded-xl px-4 py-[14px] text-[14px] font-semibold text-white/60 hover:bg-white/10 hover:text-white"
        >
          <Icon name="logout" className="w-[18px] h-[18px]" />
          <span>Log out</span>
        </button>
        <div className="mt-auto p-4 border-t border-white/10">
          <p className="text-white font-semibold text-sm truncate">{atName()}</p>
          <div className="flex items-center justify-between mt-1">
            <p className="text-gray-400 text-xs">{roleLabel()}</p>
            <a href={`tel:${phone}`} className="text-gray-400 text-xs font-medium underline underline-offset-2 hover:text-white">
              {phone}
            </a>
          </div>
        </div>
      </aside>
      <div className="md:pl-[280px]">
        {dashboard ? mainHeader : innerHeader}
        <main className="mx-auto min-h-screen w-full max-w-6xl overflow-y-auto px-4 pb-6 pt-20 [webkit-overflow-scrolling:touch] sm:px-8 md:pt-24">
          {mainInner}
        </main>
      </div>
    </>
  );
}
