import { Icon, BlueTick } from "./ui";
import { Link } from "./Nav";
import { seedStaff, staffList, onlineState, initialsOf } from "../lib/helpers";

/* potential helpers panel (submit page, laptop/ipad only) */
export default function HelpersPanel() {
  seedStaff();
  const top = staffList().slice(0, 3);
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-5">
        <div className="flex items-center justify-between">
          <div className="text-[15px] font-bold text-[#0a1931]">Potential Helpers</div>
          <span className="rounded-full bg-[#fff8dc] px-2 py-1 text-[11px] font-bold text-[#0a1931]">Verified</span>
        </div>
        <div className="mt-4 space-y-3">
          {top.map((s) => {
            const o = onlineState(s);
            return (
              <Link
                key={s.id}
                to={`/messages/${s.id}`}
                className="flex items-center gap-3 rounded-xl border border-[#eef2f7] p-3 hover:bg-[#f8fafc]"
              >
                <span className="relative grid h-10 w-10 flex-none place-items-center rounded-full bg-[#001233] text-[13px] font-bold text-white">
                  {initialsOf(s.name)}
                  <span className="absolute -bottom-0 -right-0 h-3 w-3 rounded-full border-2 border-white" style={{ background: o.dot }}></span>
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1 text-[13px] font-bold text-[#0a1931]">
                    <span className="truncate">{s.name}</span>
                    <BlueTick className="w-3.5 h-3.5 flex-none" />
                  </div>
                  <div className="truncate text-[12px] text-[#64748b]">{s.title}</div>
                </div>
              </Link>
            );
          })}
        </div>
        <Link
          to="/messages"
          className="mt-3 block rounded-xl border-[1.5px] border-[#e2e8f0] py-2 text-center text-[13px] font-bold text-[#0a1931] hover:bg-[#f8fafc]"
        >
          See all verified staff
        </Link>
      </div>
      <div className="rounded-2xl bg-[#0a1931] p-4 text-white">
        <div className="flex items-center gap-2 text-[13px] font-bold">
          <span className="text-[#ffd700]">
            <Icon name="eye" className="w-4 h-4" />
          </span>
          Celestial Eye Guarded
        </div>
        <p className="mt-1 text-[12px] text-white/60">Every task is monitored for your safety.</p>
      </div>
    </div>
  );
}
