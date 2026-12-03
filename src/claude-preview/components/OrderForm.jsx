import { useEffect, useRef, useState } from "react";
import { Icon } from "./ui";
import { useNavigate } from "./Nav";
import AppShell from "./AppShell";
import HelpersPanel from "./HelpersPanel";
import { read, write } from "../lib/storage";
import {
  WA,
  money,
  user,
  items,
  getBal,
  setBal,
  addNotif,
  ranges,
  amount,
  fileSize,
  shortId,
} from "../lib/helpers";

const inputCls =
  "h-[52px] w-full rounded-xl border-[1.5px] border-[#e2e8f0] bg-[#f8fafc] px-4 text-[14px] font-medium text-[#0a1931] placeholder:font-normal placeholder:text-[#9aa8bc] focus:border-[#0a1931] focus:outline-none focus:ring-4 focus:ring-[rgba(255,215,0,0.15)]";

const clockTime = (t) => new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const PROJECT_WA = `https://wa.me/${WA}?text=${encodeURIComponent(
  "No auto fixed price - A staff will communicate with you for Project pricing"
)}`;

/* ---------- "Complete Your Academic Profile" modal ---------- */
function AcademicModal({ profile, toast, onCancel, onSaved }) {
  const [school, setSchool] = useState("");
  const [customSchool, setCustomSchool] = useState("");
  const [department, setDepartment] = useState("");
  const [level, setLevel] = useState("");
  const [matric, setMatric] = useState("");
  const custom = school === "__custom";

  const submit = (e) => {
    e.preventDefault();
    let sch = school;
    if (sch === "__custom") {
      sch = customSchool.trim();
      if (sch.length < 3) return toast("Please type your university name");
    }
    const updated = {
      ...profile,
      school: sch,
      schoolName: sch,
      department,
      level,
      matricNumber: matric.trim(),
      profileCompleted: true,
    };
    write("currentUser", updated);
    write("unieveryhelp_user", updated);
    write("isLoggedIn", true);
    write("lastActivity", Date.now());
    onSaved(updated);
    toast("Profile updated");
  };

  const fieldCls = "h-12 rounded-xl border border-[#e2e8f0] px-3 text-[14px] text-[#0a1931]";
  return (
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onCancel()}
    >
      <div className="w-full max-w-md rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl msg-in">
        <h2 className="text-[20px] font-extrabold text-[#0a1931]">Complete Your Academic Profile</h2>
        <p className="mt-2 text-[13px] text-[#64748b]">Save these details once to continue.</p>
        <form onSubmit={submit} className="mt-5 flex flex-col gap-3">
          <select required value={school} onChange={(e) => setSchool(e.target.value)} className={fieldCls}>
            <option value="">University / School *</option>
            <option>University of Lagos</option>
            <option>University of Ibadan</option>
            <option>University of Nigeria</option>
            <option>Ahmadu Bello University, Zaria (ABU)</option>
            <option>Obafemi Awolowo University (OAU)</option>
            <option>University of Benin (UNIBEN)</option>
            <option value="__custom">Other (type your university)</option>
          </select>
          <input
            autoFocus={custom}
            required={custom}
            maxLength={120}
            value={customSchool}
            onChange={(e) => setCustomSchool(e.target.value)}
            placeholder="Type your university name *"
            className={`${custom ? "" : "hidden "}${fieldCls}`}
          />
          <input
            required
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            placeholder="Department *"
            className={fieldCls}
          />
          <select required value={level} onChange={(e) => setLevel(e.target.value)} className={fieldCls}>
            <option value="">Level *</option>
            {[100, 200, 300, 400, 500, 600].map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
            <option>Masters</option>
            <option>PhD</option>
          </select>
          <label className="text-[12px] font-semibold text-[#64748b]">
            Matric Number <span className="font-normal">Optional</span>
            <input
              value={matric}
              onChange={(e) => setMatric(e.target.value)}
              placeholder="e.g. 2021/123456 (Optional)"
              className="mt-1 h-12 w-full rounded-xl border border-[#e2e8f0] px-3 text-[14px] text-[#0a1931]"
            />
          </label>
          <div className="mt-2 flex gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 rounded-xl border border-[#e2e8f0] py-3 text-[14px] font-bold text-[#64748b]"
            >
              Cancel
            </button>
            <button type="submit" className="flex-1 rounded-xl bg-[#ffd700] py-3 text-[14px] font-extrabold text-[#0a1931]">
              Save Academic Details
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ---------- "Order placed" modal (rendered by the root app after navigation) ---------- */
export function OrderPlacedModal({ info, onClose }) {
  const { order, title, price, hours } = info;
  const dl = new Date(Date.now() + Number(hours || 0) * 36e5);
  return (
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-md rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl msg-in">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-600">✓</div>
          <h2 className="mt-3 text-[20px] font-extrabold text-[#0a1931]">Order placed</h2>
          <p className="mt-1 text-[13px] text-[#64748b]">Your payment and assignment were received.</p>
          <div className="mt-4 space-y-2 rounded-xl bg-[#f8fafc] p-4 text-left text-[13px]">
            <div className="flex justify-between">
              <span className="text-[#64748b]">Order</span>
              <b>{shortId(order)}</b>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748b]">Title</span>
              <b className="ml-3 truncate">{title}</b>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748b]">Price</span>
              <b>₦{Number(price).toLocaleString()}</b>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748b]">Deadline</span>
              <b>{isNaN(dl) ? "-" : dl.toLocaleString()}</b>
            </div>
          </div>
          <button type="button" className="btn mt-5 w-full" onClick={onClose}>
            View My Assignments
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * New Assignment page.
 * Props:
 *   onLogout       - sidebar "Log out"
 *   toast          - (text) => void
 *   onOrderPlaced  - ({ order, title, price, hours }) => void, called ~300ms after navigating to
 *                    /my-assignments so the root app can render <OrderPlacedModal/>
 */
export default function OrderForm({ onLogout, toast, onOrderPlaced }) {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(() => user() || read("unieveryhelp_user", null) || {});
  const u = profile;
  const userId = String(u.username || u.id || u.email || u.phone || "").trim();
  const draftKey = userId ? `unieveryhelp_draft_${userId}` : "";
  const pendingKey = userId ? `unieveryhelp_pending_${userId}` : "";

  const weekend = [0, 6].includes(new Date().getDay());
  const [d] = useState(() => {
    ["draft", "unieveryhelp_draft", "draft_assignment", "unieveryhelp_draft_assignment", "pending_order_to_pay"].forEach((k) =>
      localStorage.removeItem(k)
    );
    return userId ? read(draftKey, read(pendingKey, {})) : {};
  });

  const [title, setTitle] = useState(d.title || "");
  const [courseCode, setCourseCode] = useState(d.courseCode || "");
  const [description, setDescription] = useState(d.description || "");
  const [track, setTrack] = useState(d.track || "cheap");
  const [hours, setHours] = useState(weekend ? "48" : d.turnaround || "48");
  const [pages, setPages] = useState(Number(d.pages || 1));
  const [selectedFile, setSelectedFile] = useState(null);
  const [draftStatus, setDraftStatus] = useState(
    d.timestamp ? "Draft saved • " + clockTime(d.timestamp) : "Draft not saved yet"
  );
  const [busy, setBusy] = useState(false);
  const [academicOpen, setAcademicOpen] = useState(false);
  const fileInput = useRef(null);

  const academicOk = !!((u.school || u.schoolName) && u.department && u.level);

  /* autosave draft whenever a field changes */
  useEffect(() => {
    if (!userId) return;
    const timestamp = Date.now();
    write(draftKey, { title, courseCode, description, track, turnaround: hours, pages, timestamp });
    setDraftStatus("Draft saved • " + clockTime(timestamp));
  }, [title, courseCode, description, track, hours, pages]); // eslint-disable-line react-hooks/exhaustive-deps

  const onFile = (e) => {
    const f = e.target.files[0];
    if (!f) return setSelectedFile(null);
    if (f.size > 10 * 1024 * 1024) {
      toast("File too large. Max 10MB");
      e.target.value = "";
      return setSelectedFile(null);
    }
    setSelectedFile({ name: f.name, size: f.size });
  };

  const submit = async (e) => {
    e.preventDefault();
    const t = title.trim(),
      course = courseCode.trim(),
      desc = description.trim();
    if (!t || !course || !desc) return toast("Fill all fields");
    if (busy || !academicOk) return;
    setBusy(true);
    await new Promise((resolve) => setTimeout(resolve, 1200));
    const prof = user() || read("unieveryhelp_user", null) || {};
    const supabaseForm = new FormData();
    supabaseForm.append("title", desc);
    supabaseForm.append("course", title.trim());
    supabaseForm.append("uploaded_by", String(prof.username || prof.id || prof.email || prof.phone || ""));
    supabaseForm.append("student_email", String(prof.email || ""));
    if (fileInput.current?.files?.[0]) supabaseForm.append("file", fileInput.current.files[0]);

    const base = {
      id: "a-" + Date.now(),
      title: t,
      courseCode: course.toUpperCase(),
      description: desc,
      track,
      pages,
      file: selectedFile,
      createdAt: new Date().toISOString(),
    };

    if (track === "project") {
      write("assignments", [{ ...base, deadline: null, price: null, status: "Received" }, ...items()]);
      addNotif("Your PROJECT request has been received. A staff will communicate with you shortly for pricing.");
      if (draftKey) localStorage.removeItem(draftKey);
      ["draft", "unieveryhelp_draft", "draft_assignment", "unieveryhelp_draft_assignment"].forEach((k) =>
        localStorage.removeItem(k)
      );
      toast("Project request sent. Staff will contact you.");
      return navigate("/my-assignments");
    }

    const price = amount(track, pages, hours);
    const latest = user() || read("unieveryhelp_user", null) || {};
    write("currentUser", latest);
    write("unieveryhelp_user", latest);
    write("isLoggedIn", true);
    write("lastActivity", Date.now());
    const walletBalance = getBal();
    if (walletBalance < price) {
      const pending = {
        title: t,
        courseCode: course.toUpperCase(),
        description: desc,
        fileName: selectedFile?.name || "",
        track,
        deadline: hours,
        pages,
        price,
        timestamp: Date.now(),
      };
      if (userId) write(pendingKey, pending);
      return navigate("/wallet?reason=low_balance&required=" + price);
    }
    setBal(walletBalance - price);
    const order = {
      id: "UH" + Date.now(),
      title: t,
      courseCode: course.toUpperCase(),
      description: desc,
      fileName: selectedFile?.name || "",
      track,
      deadline: hours,
      pages,
      price,
      status: "awaiting_writer",
      paymentStatus: "paid",
      studentId: String(latest.username || latest.id || latest.email || latest.phone || "student"),
      studentName: latest.fullName || latest.username || latest.email || "",
      createdAt: new Date().toISOString(),
    };
    const orders = read("unieveryhelp_orders", []);
    orders.unshift(order);
    write("unieveryhelp_orders", orders);
    write("assignments", [{ ...order, status: "Awaiting Writer" }, ...items()]);
    if (draftKey) localStorage.removeItem(draftKey);
    if (pendingKey) localStorage.removeItem(pendingKey);
    ["draft", "unieveryhelp_draft", "draft_assignment", "unieveryhelp_draft_assignment", "pending_order_to_pay"].forEach(
      (k) => localStorage.removeItem(k)
    );
    navigate("/my-assignments");
    setTimeout(() => onOrderPlaced?.({ order, title: t, price, hours }), 300);
  };

  /* ----- derived pricing ----- */
  const project = track === "project";
  const p24 = project ? 0 : amount(track, pages, "24");
  const p48 = project ? 0 : amount(track, pages, "48");
  const p72 = project ? 0 : amount(track, pages, "72");
  const orig72 = Math.round(p72 * 1.11);
  const price = project ? null : amount(track, pages, hours);
  const sel = (h) => (hours === h ? "ring-2 ring-[#0a1931] ring-offset-2" : "");
  const pickHours = (h) => {
    if (weekend && h === "24") return toast("Weekend: 48 hours minimum");
    setHours(h);
  };

  const trackCls = (t) => {
    const on = track === t;
    if (!on) return "border-[1.5px] border-[#e2e8f0] bg-white";
    return t === "project"
      ? "border-2 border-[#059669] bg-[#ecfdf5]"
      : "border-2 border-[#0a1931] bg-[#fffef0] shadow-[0_0_0_3px_rgba(255,215,0,0.25)]";
  };

  const textareaCls =
    "w-full rounded-xl border-[1.5px] border-[#e2e8f0] bg-[#f8fafc] p-4 text-[14px] font-medium leading-6 text-[#0a1931] placeholder:font-normal placeholder:text-[#9aa8bc] focus:border-[#0a1931] focus:outline-none focus:ring-4 focus:ring-[rgba(255,215,0,0.15)]";

  return (
    <AppShell
      currentPath="/my-assignments/new"
      onLogout={onLogout}
      toast={toast}
      title="New Assignment"
      breadcrumb="My Assignments › New Assignment"
      back="/my-assignments"
    >
      <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <section className="space-y-6">
          <div className="rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-[14px] font-bold text-[#0a1931]">Course</span>
                <input
                  required
                  className={inputCls}
                  name="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Mass Communication, Anatomy, Economics"
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-[14px] font-bold text-[#0a1931]">Course Code</span>
                <input
                  className={inputCls}
                  name="courseCode"
                  value={courseCode}
                  onChange={(e) => setCourseCode(e.target.value)}
                  placeholder="e.g. MAC 401, ANA 304, ECO 302"
                />
              </label>
            </div>
            <label className="mt-5 block">
              <span className="mb-2 block text-[14px] font-bold text-[#0a1931]">Assignment Description</span>
              <textarea
                required
                rows={5}
                name="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={textareaCls}
                placeholder="e.g. Field research: Assess the impact of social media on radio listenership in Nigeria"
              />
              <span className="mt-2 block text-[12px] text-[#94a3b8]">{draftStatus}</span>
            </label>
            <div className="mt-5">
              <span className="mb-2 block text-[14px] font-bold text-[#0a1931]">Attach file (optional)</span>
              <label
                htmlFor="file-upload"
                className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-[1.5px] border-dashed border-[#cbd5e1] bg-[#f8fafc] px-4 py-6 text-[14px] font-semibold text-[#0a1931] hover:border-[#0a1931]"
              >
                <Icon name="upload" className="w-5 h-5" />
                Attach file (optional)
              </label>
              <input
                id="file-upload"
                ref={fileInput}
                type="file"
                className="hidden"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                onChange={onFile}
              />
              {selectedFile && (
                <div className="mt-2 flex items-center gap-2 rounded-xl border border-[#e2e8f0] bg-white p-3 text-[13px] text-[#0a1931]">
                  <Icon name="file" className="w-4 h-4" />
                  <span className="truncate">{selectedFile.name}</span>
                  <span className="ml-auto text-[#94a3b8]">{fileSize(selectedFile.size)}</span>
                </div>
              )}
              <p className="mt-2 text-[12px] text-[#94a3b8]">Max 10MB · Accepted: pdf, doc, docx, jpg, png</p>
            </div>
          </div>

          <div className="rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-6">
            <b className="text-[14px] text-[#0a1931]">Step 1 · Select Track</b>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <button type="button" onClick={() => setTrack("cheap")} className={`relative rounded-2xl p-5 text-left ${trackCls("cheap")}`}>
                <div className="flex items-center justify-between">
                  <b className="text-[13px] font-extrabold tracking-wide text-[#0a1931]">CHEAP TEXT WORK</b>
                  <span className={`${track === "cheap" ? "" : "hidden "}text-[#0a1931]`}>
                    <Icon name="check" className="w-4 h-4" />
                  </span>
                </div>
                <div className="mt-1 text-[12px] text-[#64748b]">PDF only, text only</div>
                <div className="mt-2 text-[13px] font-semibold text-[#0a1931]">From ₦600</div>
              </button>
              <button type="button" onClick={() => setTrack("technical")} className={`relative rounded-2xl p-5 text-left ${trackCls("technical")}`}>
                <div className="flex items-center justify-between">
                  <b className="text-[13px] font-extrabold tracking-wide text-[#0a1931]">TECHNICAL WORK</b>
                  <span className={`${track === "technical" ? "" : "hidden "}text-[#0a1931]`}>
                    <Icon name="check" className="w-4 h-4" />
                  </span>
                </div>
                <div className="mt-1 text-[12px] text-[#64748b]">Calculation, PDF with diagram or code</div>
                <div className="mt-2 text-[13px] font-semibold text-[#0a1931]">From ₦1,500/page</div>
              </button>
              <button type="button" onClick={() => setTrack("project")} className={`relative rounded-2xl p-5 text-left ${trackCls("project")}`}>
                <div className="flex items-center justify-between">
                  <b className="text-[13px] font-extrabold tracking-wide text-[#059669]">PROJECT</b>
                  <span className={`${track === "project" ? "" : "hidden "}text-[#059669]`}>
                    <Icon name="check" className="w-4 h-4" />
                  </span>
                </div>
                <div className="mt-1 text-[12px] text-[#64748b]">Staff will communicate with you</div>
                <div className="mt-2 text-[13px] font-semibold text-[#059669]">No auto fixed price</div>
              </button>
            </div>
          </div>

          <div className="rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-6">
            <b className="text-[14px] text-[#0a1931]">Step 2 · Choose Deadline</b>
            <div className="mt-4 flex flex-col gap-3">
              {project ? (
                <div className="rounded-2xl border-[1.5px] border-[#a7f3d0] bg-[#ecfdf5] p-5">
                  <b className="text-[15px] text-[#059669]">No auto fixed price</b>
                  <p className="mt-1 text-[13px] leading-6 text-[#047857]">
                    Projects are priced manually. A verified staff will communicate with you for Project pricing.
                  </p>
                  <a
                    href={PROJECT_WA}
                    target="_blank"
                    className="mt-3 inline-flex items-center gap-2 rounded-[10px] bg-[#059669] px-5 py-3 text-[13px] font-bold text-white"
                  >
                    <Icon name="message" className="w-4 h-4" />
                    Contact Verified Staff
                  </a>
                </div>
              ) : (
                <>
                  <div className="relative rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-5">
                    <div className="flex items-center justify-between">
                      <div className="text-[20px] font-extrabold text-[#0a1931]">1-4 Hours</div>
                      <span className="rounded-full bg-red-100 px-2 py-1 text-[10px] font-bold text-red-600">URGENT</span>
                    </div>
                    <div className="mt-1 text-[11px] font-bold tracking-widest text-[#fbbf24]">EMERGENCY</div>
                    <div className="mt-2 text-[14px] font-semibold text-[#059669]">Contact Verified Staff</div>
                    <a
                      href={`https://wa.me/${WA}`}
                      target="_blank"
                      className="mt-3 inline-flex items-center gap-2 rounded-[10px] bg-[#059669] px-5 py-3 text-[13px] font-bold text-white"
                    >
                      <Icon name="message" className="w-4 h-4" />
                      Chat on WhatsApp
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => pickHours("24")}
                    className={`relative w-full rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-5 text-left ${
                      weekend ? "cursor-not-allowed opacity-40" : ""
                    } ${!weekend ? sel("24") : ""}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="text-[20px] font-extrabold text-[#0a1931]">24 Hours</div>
                      <div className="text-[24px] font-extrabold text-[#0a1931]">{money(p24)}</div>
                    </div>
                    <div className="mt-1 text-[11px] font-bold tracking-widest text-[#fbbf24]">FAST DELIVERY</div>
                    <div className="mt-1 text-[13px] text-[#94a3b8]">Best for urgent tasks</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => pickHours("48")}
                    className={`relative w-full rounded-2xl border-[1.5px] border-t-[3px] border-[#e2e8f0] border-t-[#fbbf24] bg-white p-5 text-left ${sel("48")}`}
                  >
                    <span className="absolute -top-3 right-4 rounded-full bg-[#fbbf24] px-3 py-1 text-[11px] font-bold text-[#0a1931]">
                      Most Popular
                    </span>
                    <div className="flex items-center justify-between">
                      <div className="text-[20px] font-extrabold text-[#0a1931]">48 Hours</div>
                      <div className="text-[24px] font-extrabold text-[#0a1931]">{money(p48)}</div>
                    </div>
                    <div className="mt-1 text-[11px] font-bold tracking-widest text-[#fbbf24]">STANDARD</div>
                    <div className="mt-1 text-[13px] text-[#94a3b8]">Recommended balance</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => pickHours("72")}
                    className={`relative w-full rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-5 text-left ${sel("72")}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-[18px] font-bold text-[#0a1931]">72 Hours</div>
                      <div className="flex items-center gap-2">
                        <span className="text-[22px] font-extrabold text-[#0a1931]">{money(p72)}</span>
                        <span className="text-[14px] text-[#94a3b8] line-through">{money(orig72)}</span>
                        <span className="rounded-full bg-[#ffd700] px-2 py-1 text-[11px] font-bold text-[#0a1931]">10% OFF</span>
                      </div>
                    </div>
                    <div className="mt-1 text-[12px] font-bold tracking-widest text-[#f59e0b]">EXTENDED</div>
                    <div className="mt-1 text-[13px] text-[#64748b]">More time for detailed work</div>
                  </button>
                </>
              )}
            </div>
          </div>
        </section>

        <aside className="h-fit space-y-4 ">
          <div className="rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-5">
            <div className="text-[14px] font-bold text-[#0a1931]">Order Summary</div>
            <label className="mt-4 block">
              <span className="mb-2 block text-[13px] font-semibold text-[#0a1931]">Number of pages</span>
              <select
                value={pages}
                onChange={(e) => setPages(Number(e.target.value))}
                className="h-[52px] w-full rounded-xl border-[1.5px] border-[#e2e8f0] bg-[#f8fafc] px-4 text-[14px] text-[#0a1931] focus:border-[#0a1931] focus:outline-none"
              >
                {ranges.map((r, i) => (
                  <option key={r} value={i + 1}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
            <div className="mt-4 flex items-center justify-between border-t border-[#e2e8f0] pt-4">
              <span className="text-[13px] text-[#64748b]">Total</span>
              <span className="text-[28px] font-extrabold text-[#0a1931]">{project ? "Staff quote" : money(price)}</span>
            </div>
            <div className="text-right text-[12px] text-[#94a3b8]">
              {!project && hours === "72" && (
                <>
                  <span className="line-through">{money(Math.round(price * 1.11))}</span> · 10% OFF applied
                </>
              )}
            </div>
            <div>
              {project && (
                <a
                  href={PROJECT_WA}
                  target="_blank"
                  className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#059669] text-[14px] font-bold text-white"
                >
                  <Icon name="message" className="w-4 h-4" />
                  Contact Verified Staff
                </a>
              )}
            </div>
            <div className="mt-4 flex gap-3 rounded-xl border border-[#fde68a] bg-[#fff8dc] p-4">
              <span className="flex h-8 w-8 flex-none items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                <Icon name="info" className="w-4 h-4" />
              </span>
              <p className="text-[13px] leading-6 text-[#57534e]">
                Payment is made from your Wallet. Fund your wallet before posting a task.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAcademicOpen(true)}
              className={`${
                academicOk ? "hidden " : ""
              }mt-4 flex h-12 w-full items-center justify-center rounded-xl border border-[#cbd5e1] bg-[#f8fafc] text-[14px] font-extrabold text-[#475569]`}
            >
              Complete Academic Details
            </button>
            <button
              type="submit"
              disabled={!academicOk || busy}
              className={`mt-3 flex h-14 w-full items-center justify-center rounded-xl ${
                !academicOk
                  ? "cursor-not-allowed bg-[#e2e8f0] text-[#94a3b8]"
                  : "bg-[#ffcf33] text-[#0a1931] shadow hover:bg-[#ffd700]"
              } ${busy ? "cursor-wait opacity-80 " : ""}text-[16px] font-extrabold`}
            >
              {busy ? (
                <>
                  <span className="mr-2 h-5 w-5 animate-spin rounded-full border-2 border-[#0a1931]/30 border-t-[#0a1931]"></span>
                  Submitting...
                </>
              ) : project ? (
                "Send Project Request →"
              ) : (
                "Post Task & Pay →"
              )}
            </button>
            <p
              className={`${
                academicOk ? "hidden " : ""
              }mt-2 text-center text-[12px] leading-5 text-[#94a3b8]`}
            >
              Please complete your academic details to enable posting
            </p>
            <p className="mt-3 text-center text-[12px] leading-5 text-[#94a3b8]">
              Your wallet is charged instantly when you post a task.
            </p>
          </div>
          <div className="hidden lg:block">
            <HelpersPanel />
          </div>
        </aside>
      </form>

      {academicOpen && (
        <AcademicModal
          profile={profile}
          toast={toast}
          onCancel={() => setAcademicOpen(false)}
          onSaved={(updated) => {
            setProfile(updated);
            setAcademicOpen(false);
          }}
        />
      )}
    </AppShell>
  );
}
