import { useState } from "react";
import { Icon } from "./ui";
import AppShell from "./AppShell";
import { write } from "../lib/storage";
import { notifs, uid, timeAgo } from "../lib/helpers";

export default function Notifications({ onLogout, toast }) {
  /* showing the page marks everything as read (same as the original) */
  const [list] = useState(() => {
    const l = notifs();
    write("notif_" + uid(), l.map((n) => ({ ...n, read: true })));
    return l;
  });

  return (
    <AppShell currentPath="/notifications" onLogout={onLogout} toast={toast} title="Notifications" back="/dashboard">
      {list.length ? (
        <div className="mt-1 space-y-3">
          {list.map((n) => (
            <div key={n.id} className="flex gap-3 rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-4">
              <span className="mt-[6px] h-2 w-2 flex-none rounded-full bg-[#3b82f6]"></span>
              <div>
                <div className="text-[14px] font-semibold leading-6 text-[#0a1931]">{n.text}</div>
                <div className="text-[12px] text-[#94a3b8]">{timeAgo(n.time)}</div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-6 flex min-h-[300px] flex-col items-center justify-center rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-10 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#f1f5f9] text-[#94a3b8]">
            <Icon name="bell" className="w-7 h-7" />
          </div>
          <div className="mt-4 text-[16px] font-bold text-[#0a1931]">No notifications</div>
          <p className="mt-2 text-[14px] text-[#64748b]">You are all caught up.</p>
        </div>
      )}
    </AppShell>
  );
}
