import React, { useMemo, useState } from "react";

// Values transcribed from the source portal's pricing table (student.html).
const PRICE_TABLE = {
  cheap: { 24: [1500, 2500, 3500, 4500, 5500, 7000, 9000], 48: [1000, 1800, 2600, 3400, 4200, 5500, 7000], 72: [600, 1000, 1600, 2200, 2800, 3800, 5000] },
  technical: { 24: [3000, 5000, 7000, 9000, 11000, 14000, 18000], 48: [2000, 3500, 5000, 6500, 8000, 10500, 13000], 72: [1500, 2500, 3500, 4500, 5500, 7000, 9000] },
};
const PAGE_RANGES = ["1–10", "11–20", "21–30", "31–40", "41–60", "61–90", "91+"];
const money = (n) => `₦${Number(n || 0).toLocaleString("en-NG")}`;
const waLink = "https://wa.me/2348000000000";

export default function OrderForm({ onPostAssignment, user = {}, onCompleteAcademicProfile }) {
  const weekend = [0, 6].includes(new Date().getDay());
  const [form, setForm] = useState({ title: "", courseCode: "", description: "", track: "cheap", pages: 1, hours: weekend ? "48" : "48" });
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const project = form.track === "project";
  const price = useMemo(() => project ? null : PRICE_TABLE[form.track][form.hours][form.pages - 1], [form.track, form.hours, form.pages, project]);
  const selectTrack = (track) => setForm((v) => ({ ...v, track, hours: weekend ? "48" : v.hours }));
  const chooseFile = (e) => {
    const chosen = e.target.files?.[0] || null;
    if (chosen && chosen.size > 10 * 1024 * 1024) { setError("File too large. Maximum size is 10MB."); e.target.value = ""; setFile(null); return; }
    setError(""); setFile(chosen);
  };
  const submit = (e) => {
    e.preventDefault(); setError(""); setSubmitted(false);
    if (!form.title.trim() || !form.description.trim()) { setError("Complete the course and assignment description."); return; }
    if (!project && !form.courseCode.trim()) { setError("Enter the course code."); return; }
    const payload = { ...form, title: form.title.trim(), courseCode: form.courseCode.trim(), description: form.description.trim(), pages: Number(form.pages), turnaround: form.hours, deadline: project ? null : Number(form.hours), price, file: file ? { name: file.name, size: file.size, type: file.type, file } : null };
    if (onPostAssignment) { onPostAssignment(payload); setSubmitted(true); }
    else setError("Assignment submission is not connected. Pass an onPostAssignment callback from the parent application.");
  };
  const field = "field mt-2";
  const selected = (track) => form.track === track ? "border-2 border-[#0a1931] bg-[#fffef0] shadow-[0_0_0_3px_rgba(255,215,0,0.25)]" : "border-[1.5px] border-[#e2e8f0] bg-white";
  return <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_360px]">
    <div className="space-y-6">
      <section className="rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block text-[14px] font-bold text-[#0a1931]">Course<input className={field} name="title" value={form.title} onChange={(e)=>update("title",e.target.value)} required placeholder="e.g. Mass Communication, Anatomy, Economics" /></label>
          <label className="block text-[14px] font-bold text-[#0a1931]">Course Code<input className={field} name="courseCode" value={form.courseCode} onChange={(e)=>update("courseCode",e.target.value)} placeholder="e.g. MAC 401, ANA 304, ECO 302" /></label>
        </div>
        <label className="mt-5 block text-[14px] font-bold text-[#0a1931]">Assignment Description<textarea className={`${field} min-h-32 leading-6`} rows={5} value={form.description} onChange={(e)=>update("description",e.target.value)} required placeholder="Describe the work and your requirements" /></label>
        <div className="mt-5">
          <span className="block text-[14px] font-bold text-[#0a1931]">Attach file (optional)</span>
          <label htmlFor="assignment-file" className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-xl border-[1.5px] border-dashed border-[#cbd5e1] bg-[#f8fafc] px-4 py-6 text-[14px] font-semibold text-[#0a1931]">↥ Attach file (optional)</label>
          <input id="assignment-file" type="file" className="hidden" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" onChange={chooseFile}/>
          {file && <div className="mt-2 flex items-center gap-2 rounded-xl border border-[#e2e8f0] bg-white p-3 text-[13px] text-[#0a1931]"><span className="truncate">{file.name}</span><span className="ml-auto text-[#94a3b8]">{(file.size / 1024).toFixed(1)} KB</span><button type="button" className="font-bold" aria-label="Remove attached file" onClick={()=>setFile(null)}>×</button></div>}
          <p className="mt-2 text-[12px] text-[#94a3b8]">Max 10MB · Accepted: pdf, doc, docx, jpg, png</p>
        </div>
      </section>
      <section className="rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-6">
        <b className="text-[14px] text-[#0a1931]">Step 1 · Select Track</b>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <button type="button" onClick={()=>selectTrack("cheap")} className={`rounded-2xl p-5 text-left ${selected("cheap")}`}><b className="text-[13px] font-extrabold text-[#0a1931]">CHEAP TEXT WORK</b><p className="mt-1 text-[12px] text-[#64748b]">PDF only, text only</p><p className="mt-2 text-[13px] font-semibold text-[#0a1931]">From ₦600</p></button>
          <button type="button" onClick={()=>selectTrack("technical")} className={`rounded-2xl p-5 text-left ${selected("technical")}`}><b className="text-[13px] font-extrabold text-[#0a1931]">TECHNICAL WORK</b><p className="mt-1 text-[12px] text-[#64748b]">Calculation, PDF with diagram or code</p><p className="mt-2 text-[13px] font-semibold text-[#0a1931]">From ₦1,500/page</p></button>
          <button type="button" onClick={()=>selectTrack("project")} className={`rounded-2xl p-5 text-left ${selected("project")}`}><b className="text-[13px] font-extrabold text-[#059669]">PROJECT</b><p className="mt-1 text-[12px] text-[#64748b]">Staff will communicate with you</p><p className="mt-2 text-[13px] font-semibold text-[#059669]">No auto fixed price</p></button>
        </div>
      </section>
      <section className="rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-6">
        <b className="text-[14px] text-[#0a1931]">Step 2 · Choose Deadline</b>
        {project ? <div className="mt-4 rounded-2xl border-[1.5px] border-[#a7f3d0] bg-[#ecfdf5] p-5"><b className="text-[15px] text-[#059669]">No auto fixed price</b><p className="mt-1 text-[13px] leading-6 text-[#047857]">Projects are priced manually. A verified staff member will communicate with you for project pricing.</p><a href={`${waLink}?text=${encodeURIComponent("No auto fixed price - A staff will communicate with me for Project pricing")}`} target="_blank" rel="noreferrer" className="mt-3 inline-flex rounded-[10px] bg-[#059669] px-5 py-3 text-[13px] font-bold text-white">Contact Verified Staff</a></div> : <div className="mt-4 flex flex-col gap-3">
          <div className="rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-5"><div className="flex items-center justify-between"><b className="text-[20px] text-[#0a1931]">1–4 Hours</b><span className="rounded-full bg-red-100 px-2 py-1 text-[10px] font-bold text-red-600">URGENT</span></div><p className="mt-1 text-[11px] font-bold tracking-widest text-[#fbbf24]">EMERGENCY</p><p className="mt-2 text-[14px] font-semibold text-[#059669]">Contact Verified Staff</p><a href={waLink} target="_blank" rel="noreferrer" className="mt-3 inline-flex rounded-[10px] bg-[#059669] px-5 py-3 text-[13px] font-bold text-white">Chat on WhatsApp</a></div>
          {[{h:"24",label:"FAST DELIVERY",note:"Best for urgent tasks"},{h:"48",label:"STANDARD",note:"Recommended balance"},{h:"72",label:"EXTENDED",note:"More time for detailed work"}].map(({h,label,note})=>{const p=PRICE_TABLE[form.track][h][form.pages-1];return <button key={h} type="button" disabled={weekend&&h==="24"} onClick={()=>update("hours",h)} className={`relative w-full rounded-2xl border-[1.5px] bg-white p-5 text-left ${form.hours===h?"border-[#0a1931] ring-2 ring-[#0a1931] ring-offset-2":"border-[#e2e8f0]"} ${weekend&&h==="24"?"cursor-not-allowed opacity-40":""}`}><div className="flex items-center justify-between gap-2"><b className="text-[20px] text-[#0a1931]">{h} Hours</b><span className="text-[24px] font-extrabold text-[#0a1931]">{money(p)}</span></div><p className="mt-1 text-[11px] font-bold tracking-widest text-[#fbbf24]">{label}</p><p className="mt-1 text-[13px] text-[#94a3b8]">{weekend&&h==="24"?"Unavailable on weekends":note}</p>{h==="48"&&<span className="absolute -top-3 right-4 rounded-full bg-[#fbbf24] px-3 py-1 text-[11px] font-bold text-[#0a1931]">Most Popular</span>}{h==="72"&&<span className="absolute bottom-4 right-4 rounded-full bg-[#ffd700] px-2 py-1 text-[11px] font-bold text-[#0a1931]">10% OFF</span>}</button>;})}
        </div>}
      </section>
    </div>
    <aside className="h-fit space-y-4">
      <section className="rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-5"><div className="text-[14px] font-bold text-[#0a1931]">Order Summary</div>
        <label className="mt-4 block text-[13px] font-semibold text-[#0a1931]">Number of pages<select className="field mt-2" value={form.pages} onChange={(e)=>update("pages",Number(e.target.value))}>{PAGE_RANGES.map((r,i)=><option key={r} value={i+1}>{r}</option>)}</select></label>
        <div className="mt-4 flex items-center justify-between border-t border-[#e2e8f0] pt-4"><span className="text-[13px] text-[#64748b]">Total</span><span className="text-[28px] font-extrabold text-[#0a1931]">{project?"Staff quote":money(price)}</span></div>
        {!project&&form.hours==="72"&&<p className="text-right text-[12px] text-[#94a3b8]">10% OFF applied</p>}
        <div className="mt-4 flex gap-3 rounded-xl border border-[#fde68a] bg-[#fff8dc] p-4"><span className="text-blue-600">ⓘ</span><p className="text-[13px] leading-6 text-[#57534e]">Payment is made from your Wallet. Fund your wallet before posting a task.</p></div>
        {!(user.school||user.schoolName)&&<button type="button" onClick={onCompleteAcademicProfile} className="mt-4 w-full rounded-xl border border-[#0a1931] py-3 text-[13px] font-bold text-[#0a1931]">Complete Academic Profile</button>}
        {error&&<p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-[12px] text-red-700">{error}</p>}
        {submitted&&<p role="status" className="mt-4 rounded-lg bg-emerald-50 p-3 text-[12px] text-emerald-700">Assignment details passed to the parent callback.</p>}
        <button type="submit" className="btn mt-4 w-full">{project?"Send Project Request →":"Post Task & Pay →"}</button>
      </section>
    </aside>
  </form>;
}
