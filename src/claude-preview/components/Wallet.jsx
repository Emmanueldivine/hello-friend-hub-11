import { useState } from "react";
import { useNavigate } from "./Nav";
import AppShell from "./AppShell";
import { money, user, getBal, setBal, getAcct, addNotif, nSettings } from "../lib/helpers";

/**
 * Wallet page.
 * Props:
 *   query    - the query string after "?" in the route, e.g. "reason=low_balance&required=1500&funded=1"
 *              (replaces location.hash.split('?')[1])
 *   onLogout - sidebar "Log out"
 *   toast    - (text) => void
 * Navigation: useNavigate() from ./Nav (root app provides NavContext).
 */
export default function Wallet({ query = "", onLogout, toast }) {
  const navigate = useNavigate();
  const [bal, setBalState] = useState(() => getBal());
  const [acct] = useState(() => getAcct());
  const [amount, setAmount] = useState("");
  const name = user()?.fullName || "";

  const params = new URLSearchParams(query);
  const required = Number(params.get("required") || 0);
  const current = Number(params.get("current") || bal);
  const lowBalance = params.get("reason") === "low_balance";
  const topUpComplete = params.get("funded") === "1";

  const fund = (e) => {
    e.preventDefault();
    const amt = Number(amount);
    if (!amt || amt <= 0) return toast("Enter a valid amount");
    setBal(getBal() + amt);
    if (nSettings().wallet) addNotif("Your wallet was funded with " + money(amt) + ".");
    toast("Wallet funded with " + money(amt));
    setBalState(getBal());
    setAmount("");
    if (lowBalance) navigate("/wallet?reason=low_balance&required=" + required + "&funded=1");
  };

  return (
    <AppShell currentPath="/wallet" onLogout={onLogout} toast={toast} title="Wallet" back="/dashboard">
      {lowBalance && (
        <div className="mb-5 rounded-2xl border border-[#fde68a] bg-[#fff8dc] p-4 text-[14px] text-[#57534e]">
          <b>Fund your wallet to post assignment</b>
          <p className="mt-1">
            Need {money(required)}. Current balance: {money(current)}.
          </p>
        </div>
      )}
      <p className="text-[15px] text-[#64748b]">Fund your wallet to pay for assignments instantly.</p>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl bg-[#0a1931] p-6 text-white">
          <div className="text-[14px] text-white/70">Wallet Balance</div>
          <div className="mt-1 text-[38px] font-extrabold">{money(bal)}</div>
          <div className="mt-2 text-[12px] text-white/50">Available for payments</div>
        </div>
        <div className="rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-6">
          <div className="text-[14px] font-bold text-[#0a1931]">Your Virtual Account</div>
          <div className="mt-4 space-y-3 text-[14px]">
            <div className="flex items-center justify-between">
              <span className="text-[#64748b]">Bank</span>
              <b className="text-[#0a1931]">Paga</b>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#64748b]">Account Name</span>
              <b className="text-[#0a1931]">{name}</b>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#64748b]">Account Number</span>
              <b className="text-[18px] tracking-wider text-[#0a1931]">{acct}</b>
            </div>
          </div>
          <p className="mt-4 rounded-xl bg-[#fff8dc] p-3 text-[12px] leading-5 text-[#57534e]">
            This is a permanent test account. Real Paga funding is not connected yet, so use "Fund Wallet (Test)" below to add
            money for testing.
          </p>
        </div>
      </div>
      <div className="mt-6 rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-6">
        <div className="text-[14px] font-bold text-[#0a1931]">Fund Wallet (Test)</div>
        <form onSubmit={fund} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            inputMode="numeric"
            placeholder="Enter amount e.g 2000"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/\D/g, "").slice(0, 9))}
            className="h-[52px] flex-1 rounded-xl border-[1.5px] border-[#e2e8f0] bg-[#f8fafc] px-4 text-[14px] text-[#0a1931] focus:border-[#0a1931] focus:outline-none"
          />
          <button type="submit" className="h-[52px] rounded-xl bg-[#ffd700] px-8 text-[14px] font-bold text-[#0a1931]">
            Fund Wallet
          </button>
        </form>
        {lowBalance && topUpComplete && (
          <button
            onClick={() => navigate("/my-assignments/new")}
            className="mt-3 w-full rounded-xl border border-[#0a1931] py-3 text-[14px] font-bold text-[#0a1931]"
          >
            Return to Assignment
          </button>
        )}
      </div>
    </AppShell>
  );
}
