import React, { useState } from "react";
export const defaultStaff = [
  { id: "st-1", name: "Dr. Amaka Obi", title: "Nursing & Medical Specialist", rating: 4.9, reviews: 214, completed: 530, online: true },
  { id: "st-2", name: "Engr. Tunde Bello", title: "Engineering & Technical Writer", rating: 4.8, reviews: 176, completed: 412 },
  { id: "st-3", name: "Mrs. Chioma Eze", title: "Accounting & Finance Expert", rating: 4.7, reviews: 143, completed: 355 },
  { id: "st-4", name: "Mr. David Okafor", title: "Computer Science & Coding", rating: 4.9, reviews: 198, completed: 489 },
  { id: "st-5", name: "Barr. Ngozi Umeh", title: "Law & Legal Research", rating: 4.6, reviews: 112, completed: 268 },
  { id: "st-6", name: "Mr. Samuel Ade", title: "Economics & Business Admin", rating: 4.8, reviews: 159, completed: 377 },
];
export function Chat({ staff, messages = [], onSendMessage, onBack }) {
  const [draft, setDraft] = useState("");
  const [attachment, setAttachment] = useState(null);
  const [notice, setNotice] = useState("");
  const send = (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text && !attachment) return;
    if (!onSendMessage) { setNotice("Messaging is not connected to a parent handler. Nothing was sent."); return; }
    onSendMessage({ text, staffId: staff?.id, time: new Date().toISOString(), attachment: attachment ? { name: attachment.name, size: attachment.size, type: attachment.type, file: attachment } : null });
    setDraft(""); setAttachment(null); setNotice("");
  };
  const copyMessage = async (text) => {
    try { await navigator.clipboard.writeText(text); setNotice("Message copied."); }
    catch { setNotice("Clipboard access is unavailable in this browser."); }
  };
  return <section className="flex min-h-[70vh] flex-col overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white">
    <header className="flex items-center gap-3 bg-[#0a1931] p-4 text-white"><button onClick={onBack} className="text-xl" aria-label="Back to messages">←</button><div><b className="text-[15px]">{staff?.name || "Staff member"}</b><p className="text-[12px] text-white/70">{staff?.title || "Verified specialist"}</p></div></header>
    <div className="chat-wallpaper flex flex-1 flex-col gap-3 overflow-y-auto bg-[#E5DDD5] p-4">{messages.length ? messages.map((m, i) => <article key={m.id || i} className={`group max-w-[85%] rounded-xl px-3 py-2 text-[14px] shadow-sm ${m.from === "student" ? "ml-auto bg-[#DCF8C6] text-black" : "bg-white text-black"}`}><p className="whitespace-pre-wrap break-words">{m.text}</p>{m.attachment?.name && <p className="mt-2 border-t border-black/10 pt-2 text-[12px]">📎 {m.attachment.name}</p>}{m.text && <button type="button" onClick={()=>copyMessage(m.text)} className="mt-1 text-[10px] text-slate-500 underline">Copy</button>}</article>) : <p className="m-auto text-center text-[13px] text-[#64748b]">Your conversation will appear here when messages are provided.</p>}</div>
    {notice&&<p role="status" className="bg-[#fff8dc] px-3 py-2 text-[12px] text-[#0a1931]">{notice}</p>}
    <form onSubmit={send} className="flex flex-col gap-2 border-t border-[#e2e8f0] p-3"><div className="flex min-w-0 items-center gap-2"><label className="grid h-10 w-10 flex-none cursor-pointer place-items-center rounded-full text-xl text-[#64748b] hover:bg-[#f8fafc]" title="Attach file">＋<input type="file" hidden accept="image/*,.pdf,.doc,.docx" onChange={(e)=>setAttachment(e.target.files?.[0] || null)}/></label><input value={draft} onChange={(e) => setDraft(e.target.value)} className="h-11 min-w-0 flex-1 rounded-full border border-[#e2e8f0] px-4 text-[14px]" placeholder="Message"/><button disabled={!draft.trim()&&!attachment} className="rounded-full bg-[#ffd700] px-5 text-[13px] font-bold text-[#0a1931] disabled:opacity-50">Send</button></div>{attachment&&<div className="flex items-center gap-2 px-3 text-[12px] text-[#64748b]">📎 <span className="truncate">{attachment.name}</span><button type="button" onClick={()=>setAttachment(null)} className="ml-auto font-bold">Remove</button></div>}</form>
  </section>;
}
export default function Messages({ staff = defaultStaff, onOpenChat }) { return <div className="space-y-3"><div className="rounded-2xl bg-[#0a1931] p-4 text-[13px] font-semibold leading-5 text-white">Protected by Celestial Eye Guarded System — Monitoring everything for your safety</div><p className="text-[14px] text-[#64748b]">Chat directly with our verified specialists.</p>{staff.map((s) => <button key={s.id} onClick={() => onOpenChat?.(s)} className="flex w-full items-center gap-4 rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-4 text-left hover:border-[#0a1931]"><span className="grid h-12 w-12 flex-none place-items-center rounded-full bg-[#001233] text-[14px] font-bold text-white">{s.name.split(" ").filter((w) => !/^(dr|mr|mrs|ms|engr|barr)\.?$/i.test(w)).slice(0,2).map((w) => w[0]).join("")}</span><span className="min-w-0 flex-1"><b className="block truncate text-[15px] text-[#0a1931]">{s.name} <span className="text-[#0f5ed7]">✓</span></b><span className="block truncate text-[12px] text-[#64748b]">{s.title}</span><span className="text-[11px] text-[#64748b]">{s.online ? "Online now" : "Verified specialist"} · ★ {s.rating} ({s.reviews}) · {s.completed} completed</span></span><span className="rounded-xl bg-[#ffd700] px-5 py-2 text-[12px] font-bold text-[#0a1931]">Chat</span></button>)}</div>; }
