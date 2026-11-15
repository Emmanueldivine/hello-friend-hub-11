import React, { useState } from "react";

/**
 * Wallet screen UI. Funding is intentionally delegated to onFundWallet;
 * this component never changes the displayed balance or simulates a payment.
 * virtualAccount may contain { bank, accountName, accountNumber } when the
 * integrating application has a verified account record to display.
 */
export default function Wallet({
  walletBalance = 0,
  virtualAccount = null,
  requiredBalance = 0,
  onFundWallet,
  onReturnToAssignment,
}) {
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const balanceNumber = Number(walletBalance || 0);
  const balance = balanceNumber.toLocaleString("en-NG", { maximumFractionDigits: 2 });
  const required = Number(requiredBalance || 0);
  const lowBalance = required > balanceNumber;

  const submitFunding = async (event) => {
    event.preventDefault();
    const numericAmount = Number(amount);
    if (!Number.isSafeInteger(numericAmount) || numericAmount <= 0) {
      setError("Enter a valid amount greater than zero.");
      return;
    }
    if (!onFundWallet) {
      setError("Wallet funding is not connected. No money has been added.");
      return;
    }
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await onFundWallet({ amount: numericAmount, source: "wallet-ui" });
      if (result?.ok) {
        setNotice("Funding request submitted to the connected wallet handler.");
        setAmount("");
      } else {
        setError(result?.error || "The funding request was not confirmed by the connected handler.");
      }
    } catch {
      setError("Could not submit the funding request. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-extrabold text-[#0a1931]">Wallet</h1>
        <p className="mt-2 text-[14px] text-[#64748b]">Fund your wallet to pay for assignments instantly.</p>
      </div>

      {lowBalance && <div className="rounded-2xl border border-[#fde68a] bg-[#fff8dc] p-4 text-[14px] text-[#57534e]">
        <b>Fund your wallet to post assignment</b>
        <p className="mt-1">Required: ₦{required.toLocaleString("en-NG")} · Current balance: ₦{balance}</p>
      </div>}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="wallet-card rounded-2xl bg-[#0a1931] p-6 text-white sm:p-8">
          <p className="text-[14px] text-white/70">Wallet Balance</p>
          <p className="mt-1 text-[38px] font-extrabold">₦{balance}</p>
          <p className="mt-2 text-[12px] text-white/50">Available for payments</p>
        </section>

        {virtualAccount && <section className="rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-6">
          <h2 className="text-[14px] font-bold text-[#0a1931]">Your Virtual Account</h2>
          <div className="mt-4 space-y-3 text-[14px]">
            <div className="flex items-center justify-between gap-4"><span className="text-[#64748b]">Bank</span><b className="text-right text-[#0a1931]">{virtualAccount.bank || "—"}</b></div>
            <div className="flex items-center justify-between gap-4"><span className="text-[#64748b]">Account Name</span><b className="text-right text-[#0a1931]">{virtualAccount.accountName || "—"}</b></div>
            <div className="flex items-center justify-between gap-4"><span className="text-[#64748b]">Account Number</span><b className="text-right text-[18px] tracking-wider text-[#0a1931]">{virtualAccount.accountNumber || "—"}</b></div>
          </div>
        </section>}
      </div>

      <section className="rounded-2xl border-[1.5px] border-[#e2e8f0] bg-white p-6">
        <h2 className="text-[14px] font-bold text-[#0a1931]">Fund Wallet</h2>
        <p className="mt-2 text-[12px] leading-5 text-[#64748b]">Enter an amount to send a funding request to your connected wallet provider. This screen does not process payments or change your balance by itself.</p>
        <form onSubmit={submitFunding} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            inputMode="numeric"
            pattern="[0-9]*"
            value={amount}
            onChange={(event) => setAmount(event.target.value.replace(/\D/g, "").slice(0, 9))}
            placeholder="Enter amount e.g 2000"
            aria-label="Funding amount in naira"
            className="h-[52px] flex-1 rounded-xl border-[1.5px] border-[#e2e8f0] bg-[#f8fafc] px-4 text-[14px] text-[#0a1931] focus:border-[#0a1931] focus:outline-none"
          />
          <button type="submit" disabled={busy} className="h-[52px] rounded-xl bg-[#ffd700] px-8 text-[14px] font-bold text-[#0a1931] disabled:opacity-60">{busy ? "Submitting…" : "Fund Wallet"}</button>
        </form>
        {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-[12px] text-red-700">{error}</p>}
        {notice && <p role="status" className="mt-3 rounded-lg bg-emerald-50 p-3 text-[12px] text-emerald-700">{notice}</p>}
        {lowBalance && onReturnToAssignment && <button type="button" onClick={onReturnToAssignment} className="mt-3 w-full rounded-xl border border-[#0a1931] py-3 text-[14px] font-bold text-[#0a1931]">Return to Assignment</button>}
      </section>
    </div>
  );
}
