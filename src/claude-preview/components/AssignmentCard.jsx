import { Icon } from "./ui";
import { Link } from "./Nav";
import { money, phaseOf, deadlineDate, fmtDate, shortId } from "../lib/helpers";

export default function AssignmentCard({ a, onDownload }) {
  const ph = phaseOf(a);
  const dd = deadlineDate(a);
  let badgeCls, badgeLabel, bottom;

  if (ph.phase === 4) {
    badgeCls = "bg-[#22c55e] text-white";
    badgeLabel = "Ready";
    bottom = (
      <div className="mt-4 border-t border-[#eef2f7] pt-4">
        <div className="h-2 w-full overflow-hidden rounded-full bg-[#dcfce7]">
          <div className="h-full rounded-full bg-[#22c55e]" style={{ width: "100%" }}></div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-[13px] font-semibold text-[#22c55e]">
            <Icon name="check" className="w-4 h-4" />
            Ready for download
          </span>
          <button
            type="button"
            onClick={() => onDownload(a.id)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#22c55e] px-4 py-2 text-[13px] font-bold text-white hover:bg-[#16a34a]"
          >
            <Icon name="download" className="w-4 h-4" />
            Download
          </button>
        </div>
        <div className="mt-2 text-[11px] text-[#94a3b8]">File auto-deletes after 5 days — Save it now</div>
      </div>
    );
  } else if (ph.phase === 0) {
    badgeCls = "bg-[#ffc72c] text-[#0a1931]";
    badgeLabel = "Received";
    bottom = (
      <div className="mt-4 border-t border-[#eef2f7] pt-4 text-[13px] text-[#94a3b8]">
        Awaiting staff quote — a verified staff will contact you
      </div>
    );
  } else if (ph.phase === 1) {
    badgeCls = "bg-[#ffc72c] text-[#0a1931]";
    badgeLabel = "Received";
    bottom = (
      <div className="mt-4 border-t border-[#eef2f7] pt-4">
        <div className="h-2 w-full overflow-hidden rounded-full bg-[#fff2cc]">
          <div
            className="h-full rounded-full bg-[#F7B500] transition-all duration-700"
            style={{ width: `${ph.percent}%` }}
          ></div>
        </div>
        <div className="mt-2 text-[13px] text-[#64748b]">Awaiting writer assignment</div>
      </div>
    );
  } else {
    badgeCls = ph.phase === 3 ? "bg-[#7c3aed] text-white" : "bg-[#3b82f6] text-white";
    badgeLabel = ph.phase === 3 ? "Under Review" : "In Progress";
    bottom = (
      <div className="mt-4 border-t border-[#eef2f7] pt-4">
        <div className="h-2 w-full overflow-hidden rounded-full bg-[#e5edf7]">
          <div
            className="h-full rounded-full bg-[#3b82f6] transition-all duration-700"
            style={{ width: `${ph.percent}%` }}
          ></div>
        </div>
        <div className="mt-2 text-[13px] text-[#64748b]">
          Writer is working on it • <span>{ph.percent}%</span> done
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#eef2f7]">
      <div className="flex items-start justify-between gap-3">
        <Link
          to={`/my-assignments/${a.id}`}
          className="min-w-0 flex-1 text-[16px] font-extrabold leading-snug text-[#0a1931] hover:underline"
        >
          {a.title}
        </Link>
        <span className={`flex-none rounded-full px-3 py-1 text-[11px] font-bold ${badgeCls}`}>{badgeLabel}</span>
      </div>
      <div className="mt-1 text-[11px] font-semibold tracking-wide text-[#94a3b8]">Order {shortId(a)}</div>
      <div className="mt-3 flex items-center gap-2 text-[13px] text-[#64748b]">
        <Icon name="book" className="w-4 h-4" />
        Course: {a.courseCode}
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[13px]">
        <span className="flex items-center gap-2 text-[#64748b]">
          <Icon name="calendar" className="w-4 h-4" />
          Deadline: {fmtDate(dd)}
        </span>
        <span className="flex items-center gap-2 font-bold text-[#0a1931]">
          <Icon name="naira" className="w-4 h-4" />
          Price: {money(a.price)}
        </span>
      </div>
      {bottom}
    </div>
  );
}

/* download with 5-day storage notice modal (replaces showModal/closeModal) */
export function DownloadModal({ onCancel, onConfirm }) {
  return (
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onCancel()}
    >
      <div className="w-full max-w-md rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl msg-in">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 flex-none place-items-center rounded-full bg-[#fff8dc] text-[#0a1931]">
            <Icon name="info" className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-[17px] font-extrabold text-[#0a1931]">Important — Save your file</h3>
            <p className="mt-2 text-[14px] leading-6 text-[#475569]">
              Please save your file securely to your device. This file will be{" "}
              <b>automatically cleared from our system after 5 days</b>. Make sure to download and save it now.
            </p>
          </div>
        </div>
        <div className="mt-6 flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 rounded-xl border-[1.5px] border-[#e2e8f0] py-3 text-[14px] font-bold text-[#0a1931]"
          >
            Cancel
          </button>
          <button onClick={onConfirm} className="flex-1 rounded-xl bg-[#22c55e] py-3 text-[14px] font-bold text-white">
            <Icon name="download" className="w-4 h-4 inline mr-1" />
            Download now
          </button>
        </div>
      </div>
    </div>
  );
}
