import { useEffect, useState } from "react";
import { Icon } from "./ui";
import { Link } from "./Nav";
import AppShell from "./AppShell";
import AssignmentCard, { DownloadModal } from "./AssignmentCard";
import { items, money, phaseOf, atName, downloadWork } from "../lib/helpers";

/**
 * Props:
 *   onLogout - called by the sidebar "Log out" button
 *   toast    - (text) => void, provided by the root app
 * Navigation uses <Link> / useNavigate() from ./Nav (root app provides NavContext).
 */
export default function Dashboard({ onLogout, toast }) {
  const [, setTick] = useState(0);
  const [downloadId, setDownloadId] = useState(null);

  /* live phase updates every 30s (replaces the setInterval + DOM bar updates) */
  const all = items();
  const hasActive = all.some((a) => {
    const p = phaseOf(a).phase;
    return p === 1 || p === 2 || p === 3;
  });
  useEffect(() => {
    if (!hasActive) return undefined;
    const t = setInterval(() => setTick((n) => n + 1), 30000);
    return () => clearInterval(t);
  }, [hasActive]);

  return (
    <AppShell currentPath="/dashboard" onLogout={onLogout} toast={toast} dashboard rightPanel>
      <h1 className="text-[28px] font-extrabold tracking-tight text-[#0a1931]">Welcome back, {atName()}</h1>
      <p className="mt-1 text-[15px] text-[#64748b]">Here's an overview of your work.</p>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-4">
          <b className="text-[24px] text-[#0a1931]">{all.length}</b>
          <p className="text-[12px] text-[#64748b]">Total</p>
        </div>
        <div className="rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-4">
          <b className="text-[24px] text-[#0a1931]">
            {all.filter((a) => phaseOf(a).phase >= 0 && phaseOf(a).phase <= 3).length}
          </b>
          <p className="text-[12px] text-[#64748b]">Pending</p>
        </div>
        <div className="rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-4">
          <b className="text-[24px] text-[#0a1931]">{all.filter((a) => phaseOf(a).phase === 4).length}</b>
          <p className="text-[12px] text-[#64748b]">Completed</p>
        </div>
        <div className="rounded-2xl bg-[#0a1931] p-4 text-white">
          <b className="text-[20px]">{money(all.reduce((s, a) => s + (a.price || 0), 0))}</b>
          <p className="text-[12px] text-white/60">Spent</p>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between">
        <h2 className="text-[18px] font-bold text-[#0a1931]">Recent</h2>
        <Link
          to="/my-assignments/new"
          className="inline-flex items-center gap-2 rounded-xl bg-[#ffd700] px-5 py-3 text-[14px] font-bold text-[#0a1931]"
        >
          <Icon name="plus" className="w-4 h-4" />
          New Assignment
        </Link>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {all.length ? (
          all.slice(0, 4).map((a) => <AssignmentCard key={a.id} a={a} onDownload={setDownloadId} />)
        ) : (
          <div className="rounded-2xl border border-dashed border-[#e2e8f0] p-12 text-center text-[14px] text-[#64748b]">
            No assignments yet.
          </div>
        )}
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
