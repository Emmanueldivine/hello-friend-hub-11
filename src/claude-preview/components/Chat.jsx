import { useEffect, useRef, useState } from "react";
import { Icon, BlueTick } from "./ui";
import { useNavigate } from "./Nav";
import Messages from "./Messages";
import { read, write } from "../lib/storage";
import {
  user,
  uid,
  seedStaff,
  staffList,
  onlineState,
  initialsOf,
  clock,
  addActivity,
  addNotif,
  nSettings,
} from "../lib/helpers";

/* smart rotation: reply1 -> reply2 -> keyword reply -> stop */
const pickReply = (count, txt) => {
  if (count === 0)
    return "Hello! Thanks for reaching out. I have seen your message about your assignment. Can you please share your course and deadline?";
  if (count === 1)
    return "Got it! I understand. I am reviewing your requirements now. Please upload any files if you have any.";
  const t = (txt || "").toLowerCase();
  if (/(price|cost|how much|amount|charge|\bfee\b|budget)/.test(t))
    return "For pricing, it depends on word count and deadline. Your assigned specialist will give you exact quote shortly.";
  if (/(urgent|today|tomorrow|asap|right now|immediately|deadline)/.test(t))
    return "Noted as urgent. I will prioritize it. Our specialist will join in a moment.";
  if (/^(hi|hello|hey|good morning|good afternoon|good evening)\b/.test(t) || /\b(hello|hi again)\b/.test(t))
    return "I am still here with you. Our verified specialist will take over shortly and continue from here.";
  return "Thanks for the extra details. Our verified specialist will take over shortly and continue from here.";
};

function LogPill({ m }) {
  return (
    <div className="flex justify-center w-full my-2">
      <div
        className="bg-[#E9E9EB] text-[#8E8E93] rounded-full px-2.5 py-1 flex items-center gap-1"
        style={{ fontSize: "9px", lineHeight: "12px", maxWidth: "95%", whiteSpace: "nowrap" }}
      >
        <span style={{ fontSize: "10px" }}>👁️</span>
        <span>{m.text}</span>
      </div>
    </div>
  );
}

/**
 * Full-screen WhatsApp-style chat (bypasses the app shell).
 * Props: staffId (from the route), onLogout, toast.
 */
export default function Chat({ staffId, onLogout, toast }) {
  const navigate = useNavigate();
  seedStaff();
  const staff = staffList().find((s) => s.id === staffId);
  const key = "chat_" + uid() + "_" + staffId;
  const gkey = "godeye_" + uid() + "_" + staffId;

  const [msgs, setMsgs] = useState(() => {
    let m = read(key, []);
    /* God Eye logging: one fresh pill per day per chat pair */
    const today = new Date().toDateString();
    const isGodEye = (x) => x?.type === "log" || x?.text?.includes("God Eye logging");
    if (read(gkey, "") !== today) {
      m = m.filter((x) => !isGodEye(x));
      m.push({ type: "log", text: "God Eye logging • Contact at " + clock(Date.now()) + " logged", time: Date.now(), dateString: today });
      write(gkey, today);
      write(key, m);
    }
    return m;
  });
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState("");
  const [pendingFile, setPendingFile] = useState(null);
  const [copyMenu, setCopyMenu] = useState(null); // { x, y, text }
  const viewport = useRef(null);
  const inputRef = useRef(null);
  const fileRef = useRef(null);
  const copyTimer = useRef(null);
  const logged = useRef(false);

  const o = staff ? onlineState(staff) : null;

  /* admin activity log (privacy: no content) */
  useEffect(() => {
    if (!staff || logged.current) return;
    logged.current = true;
    addActivity("[" + (user()?.fullName || "Student") + "] started chat with [" + staff.name + "]");
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* lock page scroll while the full-screen chat is open */
  useEffect(() => {
    if (!staff) return undefined;
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, [!!staff]); // eslint-disable-line react-hooks/exhaustive-deps

  /* keep the newest message in view */
  useEffect(() => {
    if (viewport.current) viewport.current.scrollTop = viewport.current.scrollHeight;
  }, [msgs.length, typing]);

  useEffect(() => {
    if (!copyMenu) return undefined;
    const t = setTimeout(() => setCopyMenu(null), 3000);
    return () => clearTimeout(t);
  }, [copyMenu]);

  if (!staff) return <Messages onLogout={onLogout} toast={toast} />;

  const showCopyMenu = (ev, copyText) => {
    ev.preventDefault();
    setCopyMenu({
      x: Math.min(ev.clientX || 20, window.innerWidth - 90),
      y: Math.min(ev.clientY || 20, window.innerHeight - 50),
      text: copyText,
    });
  };
  const copyProps = (copyText) => ({
    onContextMenu: (e) => showCopyMenu(e, copyText),
    onTouchStart: (e) => {
      const t = e.touches[0];
      copyTimer.current = setTimeout(
        () => showCopyMenu({ preventDefault() {}, clientX: t.clientX, clientY: t.clientY }, copyText),
        500
      );
    },
    onTouchEnd: () => clearTimeout(copyTimer.current),
  });

  const autoRespond = (lastTxt) => {
    if (read("takeover_" + key, false)) return;
    let count = Number(read("arc_" + key, 0));
    if (count >= 3) return;
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      const arr = read(key, []);
      arr.forEach((m) => {
        if (m.from === "me") m.status = "seen";
      });
      arr.push({ from: "staff", text: pickReply(count, lastTxt), time: Date.now() });
      count++;
      write("arc_" + key, count);
      if (count >= 3) write("takeover_" + key, true);
      write(key, arr);
      setMsgs(arr);
      if (nSettings().messages) addNotif("New message from " + staff.name);
      const sent = read(key, []).filter((m) => m.from === "me").length;
      addActivity("[" + (user()?.fullName || "Student") + "] sent " + sent + " messages to [" + staff.name + "] - awaiting staff takeover");
    }, 1500);
  };

  const send = (e) => {
    e.preventDefault();
    const txt = text.trim();
    if (!txt && !pendingFile) return;
    const arr = read(key, []);
    arr.push({
      from: "me",
      text: txt || "Sent a file",
      time: Date.now(),
      status: "delivered",
      file: pendingFile?.name,
      fileData: pendingFile?.data,
      fileType: pendingFile?.type,
    });
    write(key, arr);
    setPendingFile(null);
    setText("");
    if (inputRef.current) inputRef.current.style.height = "auto";
    setMsgs(arr);
    autoRespond(txt);
  };

  const onFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      setPendingFile({ name: f.name, type: f.type, data: r.result });
      setText((t) => t || "Sent a file: " + f.name);
    };
    r.readAsDataURL(f);
  };

  const me = user() || {};
  const myInitials = String(me.username || "A").substring(0, 2).toUpperCase();
  const logs = msgs.filter((m) => m.type === "log");
  const chatMsgs = msgs.filter((m) => m.type !== "log");

  const bubble = (m, i) => {
    if (m.from === "me") {
      const seen = m.status === "seen";
      return (
        <div key={i} className="flex justify-end w-full my-2 px-0">
          <div className="flex items-end gap-2 max-w-[75%]">
            <div
              className="msg-in max-w-full rounded-[12px] rounded-br-[3px] bg-[#DCF8C6] px-3 py-2 shadow-[0_1px_1px_rgba(0,0,0,0.08)] select-text"
              {...copyProps(m.text || "")}
            >
              <div className="mb-1 text-[12px] text-gray-500">{me.username || "Student"} • Student</div>
              <div className="whitespace-pre-wrap break-words text-[15px] leading-[19px] text-black">
                {m.file && (
                  <div className="mb-1 flex items-center gap-2 rounded-lg bg-[#0a1931]/10 p-2 text-[12px] text-[#0a1931]">
                    <Icon name="file" className="w-4 h-4" />
                    <span className="truncate">{m.file}</span>
                  </div>
                )}
                {m.fileData && m.fileType?.startsWith("image/") && (
                  <img src={m.fileData} alt="Shared image" className="mb-1 max-h-48 rounded-lg object-cover" />
                )}
                {m.text}
              </div>
              <div className="mt-1 text-right text-[11px] text-gray-500">
                {clock(m.time)} {seen ? <span className="text-[#34b7f1]">✓✓ Seen</span> : "✓ Delivered"}
              </div>
            </div>
            <span className="grid h-6 w-6 flex-none place-items-center rounded-full bg-[#E0E0E0] text-[10px] font-bold text-gray-700">
              {myInitials}
            </span>
          </div>
        </div>
      );
    }
    return (
      <div key={i} className="flex justify-start w-full my-2 px-0">
        <div className="flex items-end gap-2 max-w-[78%]">
          <span className="grid h-8 w-8 flex-none place-items-center rounded-full bg-[#0F172A] text-[11px] font-bold text-white">
            {initialsOf(staff.name)}
          </span>
          <div
            className="msg-in max-w-full rounded-[12px] rounded-bl-[3px] border border-gray-100 bg-white px-3 py-2.5 shadow-[0_1px_1px_rgba(0,0,0,0.1)] select-text"
            {...copyProps(m.text || "")}
          >
            <div className="mb-1 flex items-center gap-1 text-[11px] text-gray-500">
              {staff.name} • {staff.title} <BlueTick className="w-3.5 h-3.5 flex-none" />
            </div>
            <div className="whitespace-pre-wrap break-words text-[15px] leading-[19px] text-black">{m.text}</div>
            <div className="mt-1 text-[11px] text-gray-400">{clock(m.time)} • Seen</div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="chat-screen fixed inset-0 z-40 flex h-[100dvh] max-h-[100dvh] w-full flex-col overflow-hidden bg-[#F0F2F5]">
      <header
        className="flex h-14 shrink-0 items-center gap-2 bg-[#0F172A] px-2 text-white"
        style={{ paddingTop: "max(0.5rem,env(safe-area-inset-top))" }}
      >
        <button
          onClick={() => navigate("/messages")}
          className="grid h-10 w-10 flex-none place-items-center rounded-full text-white hover:bg-white/10"
          aria-label="Back to messages"
        >
          <Icon name="back" className="w-5 h-5" />
        </button>
        <span className="relative grid h-10 w-10 flex-none place-items-center rounded-full bg-[#1E3A5F] text-[14px] font-bold text-white">
          {initialsOf(staff.name)}
          <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[#0a1931]" style={{ background: o.dot }}></span>
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="flex items-center gap-1">
            <span className="truncate text-[15px] font-bold text-white">{staff.name}</span>
            <BlueTick className="w-4 h-4 flex-none" />
          </div>
          <div className="truncate text-[12px] text-white/70">
            {o.online ? <span className="text-[#7ee787]">online</span> : o.label}
          </div>
        </div>
        <span className="flex-none rounded-full bg-white/10 px-2 py-1 text-[11px] font-semibold text-[#ffd700]">
          <Icon name="star" className="inline-block w-3 h-3 fill-current align-[-2px]" /> {staff.rating}
        </span>
      </header>

      <div
        ref={viewport}
        className="chat-wallpaper no-scrollbar min-h-0 flex-1 overflow-y-auto overflow-x-hidden bg-[#E5DDD5] px-3 py-2"
        style={{ overscrollBehavior: "contain", WebkitOverflowScrolling: "touch" }}
      >
        <div className="flex min-h-full flex-col">
          <div className="flex shrink-0 justify-center px-1 pt-1 pb-2">
            {logs.map((m, i) => (
              <LogPill key={i} m={m} />
            ))}
          </div>
          <div className="flex flex-1 flex-col justify-end gap-2 px-1 py-1">
            {chatMsgs.map(bubble)}
            {typing && (
              <div className="flex items-end justify-start gap-2 msg-in">
                <span className="grid h-7 w-7 flex-none place-items-center rounded-full bg-[#001233] text-[10px] font-bold text-white">
                  {initialsOf(staff.name)}
                </span>
                <div className="rounded-2xl rounded-bl-md bg-white px-4 py-3 shadow-sm ring-1 ring-[#eef2f7]">
                  <span className="text-[12px] font-medium text-[#64748b]">Staff is typing</span>
                  <span className="typing-dot"></span>
                  <span className="typing-dot"></span>
                  <span className="typing-dot"></span>
                </div>
              </div>
            )}
          </div>
          <div aria-hidden="true"></div>
        </div>
      </div>

      <form
        onSubmit={send}
        className="flex h-[70px] shrink-0 w-full max-w-full box-border items-center gap-2.5 border-t border-white/5 bg-[#0F172A] px-3 py-2.5"
        style={{ boxSizing: "border-box", maxWidth: "100vw", paddingBottom: "calc(10px + env(safe-area-inset-bottom))" }}
      >
        <button
          type="button"
          onClick={() => fileRef.current.click()}
          className="grid h-8 w-8 shrink-0 place-items-center text-white/70 hover:text-white"
          aria-label="Attach file"
        >
          <Icon name="paperclip" className="w-5 h-5" />
        </button>
        <div className="mx-1 flex min-w-0 flex-1 items-center rounded-full bg-white px-4 py-2 dark:bg-[#1E1E1E]">
          <textarea
            ref={inputRef}
            rows={1}
            autoComplete="off"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              e.target.style.height = "auto";
              e.target.style.height = Math.min(e.target.scrollHeight, 96) + "px";
            }}
            className="w-full min-w-0 resize-none border-none bg-transparent text-[15px] text-black caret-black outline-none placeholder:text-gray-400 dark:text-white dark:caret-white dark:placeholder:text-white/40"
            style={{ wordBreak: "break-word" }}
            placeholder="Message"
          />
        </div>
        <input ref={fileRef} type="file" accept="image/*,.pdf,.doc,.docx" hidden onChange={onFile} />
        <button
          type="submit"
          className="grid h-9 w-9 min-h-9 min-w-9 shrink-0 place-items-center rounded-full bg-[#00C6FF] text-white shadow-sm transition hover:bg-[#00A0D1]"
          aria-label="Send"
        >
          <Icon name="send" className="w-5 h-5" />
        </button>
      </form>

      {copyMenu && (
        <div
          className="fixed z-[80] rounded-lg bg-white px-3 py-2 text-xs shadow-lg"
          style={{ left: copyMenu.x, top: copyMenu.y }}
        >
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(copyMenu.text || "");
              setCopyMenu(null);
              toast("Copied");
            }}
          >
            Copy
          </button>
        </div>
      )}
    </div>
  );
}
