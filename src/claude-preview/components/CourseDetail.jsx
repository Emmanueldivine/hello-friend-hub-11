import { useEffect, useState } from "react";
import { Icon } from "./ui";
import { Link } from "./Nav";
import AppShell from "./AppShell";
import AssignmentCard, { DownloadModal } from "./AssignmentCard";
import { items, phaseOf, downloadWork } from "../lib/helpers";

/** Props: name (decoded course name from the route), onLogout, toast */
export default function CourseDetail({ name, onLogout, toast }) {
  const [, setTick] = useState(0);
  const [downloadId, setDownloadId] = useState(null);
  const q = name.toLowerCase();
  const matched = items().filter((a) => ((a.courseCode || "") + " " + (a.title || "")).toLowerCase().includes(q));

  const hasActive = matched.some((a) => {
    const p = phaseOf(a).phase;
    return p === 1 || p === 2 || p === 3;
  });
  useEffect(() => {
    if (!hasActive) return undefined;
    const t = setInterval(() => setTick((n) => n + 1), 30000);
    return () => clearInterval(t);
  }, [hasActive]);

  return (
    <AppShell currentPath={`/courses/${encodeURIComponent(name)}`} onLogout={onLogout} toast={toast}>
      <Link to="/courses" className="text-[13px] text-[#64748b] hover:text-[#0a1931]">
        ← Courses
      </Link>
      <h1 className="mt-3 text-[26px] font-extrabold text-[#0a1931]">{name}</h1>
      <p className="mt-1 text-[14px] text-[#64748b]">
        {matched.length} assignment{matched.length === 1 ? "" : "s"} in this course.
      </p>
      {matched.length ? (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {matched.map((a) => (
            <AssignmentCard key={a.id} a={a} onDownload={setDownloadId} />
          ))}
        </div>
      ) : (
        <div className="mt-6 flex min-h-[240px] flex-col items-center justify-center rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-10 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#f1f5f9] text-[#94a3b8]">
            <Icon name="book" className="w-7 h-7" />
          </div>
          <div className="mt-4 text-[16px] font-bold text-[#0a1931]">No assignments yet</div>
          <p className="mt-2 text-[14px] text-[#64748b]">Post a task with this course to see it here.</p>
          <Link
            to="/my-assignments/new"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#ffd700] px-6 py-3 text-[14px] font-bold text-[#0a1931]"
          >
            <Icon name="plus" className="w-4 h-4" />
            New Assignment
          </Link>
        </div>
      )}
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
