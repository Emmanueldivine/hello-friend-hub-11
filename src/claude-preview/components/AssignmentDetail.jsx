import { useEffect, useState } from "react";
import { Icon } from "./ui";
import AppShell from "./AppShell";
import AssignmentCard, { DownloadModal } from "./AssignmentCard";
import MyAssignments from "./MyAssignments";
import { items, money, ranges, trackLabel, shortId, fileSize, phaseOf, downloadWork } from "../lib/helpers";

/**
 * Assignment detail.
 * Props: id (assignment id from the route), onLogout, toast.
 * If the assignment does not exist, the list page is shown (same as the original).
 */
export default function AssignmentDetail({ id, onLogout, toast }) {
  const [, setTick] = useState(0);
  const [downloadId, setDownloadId] = useState(null);
  const a = items().find((x) => x.id === id);

  const p = a ? phaseOf(a).phase : 0;
  const active = p === 1 || p === 2 || p === 3;
  useEffect(() => {
    if (!active) return undefined;
    const t = setInterval(() => setTick((n) => n + 1), 30000);
    return () => clearInterval(t);
  }, [active]);

  if (!a) return <MyAssignments onLogout={onLogout} toast={toast} />;

  return (
    <AppShell
      currentPath={`/my-assignments/${id}`}
      onLogout={onLogout}
      toast={toast}
      title={a.title}
      breadcrumb="My Assignments"
      back="/my-assignments"
    >
      <div className="text-[14px] text-[#64748b]">
        {a.courseCode} · {ranges[(a.pages || 1) - 1]} pages · {a.deadline ? a.deadline + "h · " : ""}
        {trackLabel(a.track)}
      </div>
      <div className="mt-1 text-[12px] font-semibold tracking-wide text-[#94a3b8]">Order {shortId(a)}</div>
      <div className="mt-6 rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-6">
        <div className="text-[13px] font-semibold text-[#0a1931]">Description</div>
        <p className="mt-2 whitespace-pre-line text-[14px] leading-6 text-[#64748b]">{a.description}</p>
        {a.file && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3 text-[13px] text-[#0a1931]">
            <Icon name="file" className="w-4 h-4" />
            <span className="truncate">{a.file.name}</span>
            <span className="ml-auto text-[#94a3b8]">{fileSize(a.file.size)}</span>
          </div>
        )}
        <div className="mt-5">
          <AssignmentCard a={a} onDownload={setDownloadId} />
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-[#e2e8f0] pt-4">
          <span className="text-[13px] text-[#64748b]">Amount paid</span>
          <span className="text-[20px] font-extrabold text-[#0a1931]">{money(a.price)}</span>
        </div>
      </div>
      {downloadId && (
        <DownloadModal
          onCancel={() => setDownloadId(null)}
          onConfirm={() => {
            downloadWork(downloadId);
            setDownloadId(null);
            toast("Download started — save it safely");
          }}
        />
      )}
    </AppShell>
  );
}
