import { useState } from "react";
import { Icon } from "./ui";
import AppShell from "./AppShell";
import { read, write } from "../lib/storage";
import { WA, SUPPORT_EMAIL, items, uid, addNotif } from "../lib/helpers";

const TYPE_LABELS = {
  refund: ["Selected: Request Refund (Assignment Not Done)", "bg-[#fef2f2] text-red-600"],
  delay: ["Selected: Report Delayed Assignment", "bg-[#fffbeb] text-[#b45309]"],
};

export default function Support({ onLogout, toast }) {
  const all = items();
  const [type, setType] = useState("");
  const [aid, setAid] = useState(all.length ? all[0].id : "");
  const [msg, setMsg] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (!type) return toast("Choose an issue type first");
    const m = msg.trim();
    if (!m) return toast("Please describe the issue");
    const reports = read("reports", []);
    reports.unshift({ id: "r-" + Date.now(), user: uid(), type, assignmentId: aid, message: m, time: Date.now() });
    write("reports", reports);
    addNotif(
      "Your " + (type === "refund" ? "refund request" : "delay report") + " has been received. Our team will review it shortly."
    );
    setType("");
    setMsg("");
    setAid(all.length ? all[0].id : "");
    toast("Report submitted. We will get back to you.");
  };

  return (
    <AppShell currentPath="/project-support" onLogout={onLogout} toast={toast} title="Help & Support" back="/dashboard">
      <h1 className="text-[26px] font-extrabold text-[#0a1931]">Help &amp; Support</h1>
      <p className="mt-1 text-[14px] text-[#64748b]">We are here to help. Reach us or report an issue below.</p>
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-6">
          <div className="text-[15px] font-bold text-[#0a1931]">Contact Us Direct</div>
          <p className="mt-2 text-[13px] leading-6 text-[#64748b]">Chat with our team on WhatsApp for the fastest response.</p>
          <a
            href={`https://wa.me/${WA}?text=${encodeURIComponent("Hello Unieveryhelp team, I need help.")}`}
            target="_blank"
            className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#22c55e] text-[15px] font-bold text-white hover:bg-[#16a34a]"
          >
            <Icon name="message" className="w-5 h-5" />
            Ask Our Team
          </a>
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="mt-3 flex items-center justify-center gap-2 rounded-xl border-[1.5px] border-[#e2e8f0] py-3 text-[14px] font-semibold text-[#0a1931]"
          >
            {SUPPORT_EMAIL}
          </a>
        </div>
        <div className="rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-6">
          <div className="text-[15px] font-bold text-[#0a1931]">Report an Issue</div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              onClick={() => setType("refund")}
              className="rounded-xl border-[1.5px] border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-[13px] font-bold text-red-600"
            >
              Request Refund (Assignment Not Done)
            </button>
            <button
              onClick={() => setType("delay")}
              className="rounded-xl border-[1.5px] border-[#fde68a] bg-[#fffbeb] px-4 py-3 text-[13px] font-bold text-[#b45309]"
            >
              Report Delayed Assignment
            </button>
          </div>
          <form onSubmit={submit} className="mt-4 space-y-4">
            <div
              className={
                type ? `rounded-xl px-4 py-2 text-[13px] font-semibold ${TYPE_LABELS[type][1]}` : "hidden"
              }
            >
              {type ? TYPE_LABELS[type][0] : ""}
            </div>
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-semibold text-[#0a1931]">Assignment</span>
              <select
                value={aid}
                onChange={(e) => setAid(e.target.value)}
                className="h-[52px] w-full rounded-xl border-[1.5px] border-[#e2e8f0] bg-[#f8fafc] px-4 text-[14px] text-[#0a1931] focus:border-[#0a1931] focus:outline-none"
              >
                {all.length ? (
                  all.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.title} ({a.courseCode})
                    </option>
                  ))
                ) : (
                  <option value="">No assignments yet</option>
                )}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-semibold text-[#0a1931]">Describe the issue</span>
              <textarea
                rows={4}
                value={msg}
                onChange={(e) => setMsg(e.target.value)}
                className="w-full rounded-xl border-[1.5px] border-[#e2e8f0] bg-[#f8fafc] p-4 text-[14px] leading-6 text-[#0a1931] focus:border-[#0a1931] focus:outline-none"
                placeholder="Tell us what went wrong..."
              />
            </label>
            <button className="btn w-full" type="submit">
              Submit Report
            </button>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
