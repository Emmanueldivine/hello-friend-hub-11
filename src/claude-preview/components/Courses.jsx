import { useState } from "react";
import { Icon } from "./ui";
import { Link } from "./Nav";
import AppShell from "./AppShell";
import useLoading from "../lib/useLoading";
import { customCourses, addCustomCourse, addNotif, courseCount } from "../lib/helpers";

export const COURSES = [
  ["Accounting", "naira"],
  ["Business Admin", "wallet"],
  ["Nursing", "shield"],
  ["Computer Science", "dashboard"],
  ["Economics", "book"],
  ["Law", "file"],
  ["Engineering", "settings"],
  ["Mass Comm", "message"],
  ["Education", "cap"],
  ["Marketing", "star"],
  ["Statistics", "calendar"],
  ["Political Science", "help"],
];

export default function Courses({ onLogout, toast }) {
  const [, bump] = useState(0);
  const [q, setQ] = useState("");
  const [modal, setModal] = useState(false);
  const [name, setName] = useState("");
  const [err, setErr] = useState("");
  const [loading, withLoading] = useLoading();

  const merged = [
    ...COURSES.map(([n, icon]) => ({ name: n, icon, custom: false })),
    ...customCourses().map((n) => ({ name: n, icon: "book", custom: true })),
  ];
  const ql = q.toLowerCase();
  const shown = merged.filter((c) => c.name.toLowerCase().includes(ql));

  const save = () => {
    const nm = name.trim();
    if (nm.length < 2) return setErr("Enter a valid course name");
    setErr("");
    withLoading(
      "save",
      () => {
        const added = addCustomCourse(nm);
        setModal(false);
        setName("");
        if (added) {
          addNotif('Course "' + nm + '" added to your courses.');
          toast("Course added");
        } else toast("Course already exists");
        bump((n) => n + 1);
      },
      2000
    );
  };

  return (
    <AppShell currentPath="/courses" onLogout={onLogout} toast={toast} title="Courses" back="/dashboard">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[14px] text-[#64748b]">Browse by course and view your related assignments.</p>
        <button
          onClick={() => {
            setName("");
            setErr("");
            setModal(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-[#ffd700] px-5 py-3 text-[14px] font-bold text-[#0a1931]"
        >
          <Icon name="plus" className="w-4 h-4" />
          Create New Course
        </button>
      </div>
      <div className="mt-5">
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#9aa8bc]">
            <Icon name="search" className="w-[18px] h-[18px]" />
          </span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="h-[52px] w-full rounded-xl border-[1.5px] border-[#e2e8f0] bg-white pl-11 pr-4 text-[14px] text-[#0a1931] placeholder:text-[#9aa8bc] focus:border-[#0a1931] focus:outline-none"
            placeholder="Search courses..."
          />
        </div>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map(({ name: n, icon, custom }) => {
          const c = courseCount(n);
          return (
            <Link
              key={n}
              to={`/courses/${encodeURIComponent(n)}`}
              className="group relative flex items-center gap-4 rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-4 hover:border-[#0a1931]"
            >
              <span className="grid h-12 w-12 flex-none place-items-center rounded-xl bg-[#fff8dc] text-[#0a1931] group-hover:bg-[#ffd700]">
                <Icon name={icon} className="w-6 h-6" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-[15px] font-bold text-[#0a1931]">{n}</span>
                  {custom && (
                    <span className="flex-none rounded-full bg-[#eef6ff] px-2 py-[2px] text-[10px] font-bold text-[#0f5ed7]">Custom</span>
                  )}
                </div>
                <div className="text-[12px] text-[#64748b]">
                  {c} assignment{c === 1 ? "" : "s"}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
      <div
        className={`${shown.length > 0 ? "hidden " : ""}mt-6 rounded-2xl border border-dashed border-[#e2e8f0] p-10 text-center text-[14px] text-[#64748b]`}
      >
        No courses match your search.
      </div>

      {modal && (
        <div
          className="fixed inset-0 z-[90] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
          onClick={(e) => e.target === e.currentTarget && setModal(false)}
        >
          <div className="w-full max-w-md rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl msg-in">
            <h3 className="text-[17px] font-extrabold text-[#0a1931]">Create New Course</h3>
            <p className="mt-1 text-[13px] text-[#64748b]">Add a course that is not in the list.</p>
            <label className="mt-4 block text-[13px] font-semibold text-[#0a1931]">
              Course Name
              <input
                autoFocus
                className="field mt-2"
                maxLength={60}
                placeholder="e.g Biochemistry"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <div className="mt-2">{err && <p className="rounded bg-red-50 p-2 text-[12px] text-red-700">{err}</p>}</div>
            <div className="mt-5 flex gap-3">
              <button
                onClick={() => setModal(false)}
                className="flex-1 rounded-xl border-[1.5px] border-[#e2e8f0] py-3 text-[14px] font-bold text-[#0a1931]"
              >
                Cancel
              </button>
              <button onClick={save} disabled={loading === "save"} className="btn flex-1">
                {loading === "save" ? (
                  <>
                    <span className="spinner"></span>Saving...
                  </>
                ) : (
                  "Save"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
