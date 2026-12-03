import { Icon, BlueTick } from "./ui";
import { Link } from "./Nav";
import AppShell from "./AppShell";
import { seedStaff, staffList, onlineState, initialsOf } from "../lib/helpers";

/* Messages: verified staff list */
export default function Messages({ onLogout, toast }) {
  seedStaff();
  const staff = staffList();
  return (
    <AppShell currentPath="/messages" onLogout={onLogout} toast={toast} title="Messages" back="/dashboard">
      <div className="mx-auto w-full max-w-[1200px]">
        <div className="rounded-2xl bg-[#0a1931] p-4 text-white">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-[#ffd700] text-[#0a1931]">
              <Icon name="eye" className="w-5 h-5" />
            </span>
            <p className="text-[13px] font-semibold leading-5 sm:text-[14px]">
              Protected by Celestial Eye Guarded System — Monitoring everything for your safety
            </p>
          </div>
        </div>
        <p className="mt-4 text-[14px] text-[#64748b]">Chat directly with our verified specialists.</p>
        <div className="mt-5 flex flex-col gap-3 sm:gap-4">
          {staff.map((s) => {
            const o = onlineState(s);
            return (
              <Link
                key={s.id}
                to={`/messages/${s.id}`}
                className="flex w-full items-center gap-3 rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-4 hover:border-[#0a1931] sm:gap-4 sm:p-5"
              >
                <span className="relative grid h-12 w-12 flex-none place-items-center rounded-full bg-[#001233] text-[15px] font-bold text-white sm:h-14 sm:w-14">
                  {initialsOf(s.name)}
                  <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white" style={{ background: o.dot }}></span>
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1">
                    <span className="truncate text-[15px] font-bold text-[#0a1931]">{s.name}</span>
                    <BlueTick className="w-4 h-4 flex-none" />
                  </div>
                  <div className="truncate text-[12px] text-[#64748b] sm:text-[13px]">{s.title}</div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
                    <span className={`inline-flex items-center gap-1 font-semibold ${o.badge}`}>
                      <span className="h-2 w-2 rounded-full" style={{ background: o.dot }}></span>
                      {o.online ? "Online now" : o.label}
                    </span>
                    <span className="inline-flex items-center gap-1 font-bold text-[#0a1931]">
                      <span className="text-[#F7B500]">
                        <Icon name="star" className="w-3 h-3 fill-current" />
                      </span>
                      {s.rating} <span className="font-normal text-[#94a3b8]">({s.reviews})</span>
                    </span>
                    <span className="hidden text-[#94a3b8] sm:inline">{s.completed} completed</span>
                  </div>
                </div>
                <span className="flex-none rounded-xl bg-[#ffd700] px-4 py-2 text-[12px] font-bold text-[#0a1931] sm:px-6 sm:py-2.5 sm:text-[13px]">
                  Chat
                </span>
              </Link>
            );
          })}
        </div>
        <p className="mt-6 text-center text-[12px] text-[#94a3b8]">All staff are background-checked & verified</p>
      </div>
    </AppShell>
  );
}
