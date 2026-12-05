import { createContext, useCallback, useContext, useEffect, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useStudentData, useStudentRealtime, useStudentUser } from "@/lib/student-data";
import { studentPortal } from "@/lib/student-api";
import { write } from "./storage";

const ClaudeBackendContext = createContext(null);

export function ClaudeBackendProvider({ children }) {
  const queryClient = useQueryClient();
  const { user: authUser, ready } = useStudentUser();
  const data = useStudentData(authUser?.id);
  useStudentRealtime(authUser?.id);

  useEffect(() => {
    if (!authUser || !data.profile.data) return;
    const profile = data.profile.data;
    const safeUser = {
      id: authUser.id,
      fullName: profile.full_name,
      username: profile.username || "",
      phone: profile.phone || "",
      email: profile.real_email || "",
      school: profile.school || "",
      schoolName: profile.school || "",
      department: profile.department || "",
      level: profile.level || "",
      role: "student",
    };
    write("currentUser", safeUser);
    write("unieveryhelp_user", safeUser);
    write("isLoggedIn", true);
  }, [authUser, data.profile.data]);

  const refresh = useCallback(
    () => queryClient.invalidateQueries({ queryKey: ["sp"] }),
    [queryClient],
  );

  const updateAcademicProfile = useCallback(
    async ({ school, department, level, matricNumber = "" }) => {
      if (!authUser?.id) return { ok: false };
      const { error } = await supabase
        .from("profiles")
        .update({
          school: school.trim(),
          department: department.trim(),
          level: level.trim(),
          matric_number: matricNumber.trim() || null,
          profile_completed: true,
        })
        .eq("id", authUser.id);
      if (error) return { ok: false, error };
      await refresh();
      return { ok: true };
    },
    [authUser?.id, refresh],
  );

  const value = useMemo(
    () => ({
      authUser,
      ready,
      profile: data.profile.data ?? null,
      profileLoading: data.profile.isLoading,
      orders: data.orders.data ?? [],
      ordersLoading: data.orders.isLoading,
      wallet: data.wallet.data ?? 0,
      walletLoading: data.wallet.isLoading,
      transactions: data.txs.data ?? [],
      staffMessages: data.staffMessages.data ?? [],
      notices: data.orders.data && data.txs.data
        ? (awaitNotices(data.orders.data, data.txs.data, data.staffMessages.data ?? []))
        : [],
      refresh,
      updateAcademicProfile,
      callStudentPortal: studentPortal,
    }),
    [authUser, ready, data.profile.data, data.profile.isLoading, data.orders.data, data.orders.isLoading, data.wallet.data, data.wallet.isLoading, data.txs.data, data.staffMessages.data, refresh, updateAcademicProfile],
  );

  return <ClaudeBackendContext.Provider value={value}>{children}</ClaudeBackendContext.Provider>;
}

function awaitNotices(orders, transactions, staffMessages) {
  const notices = [];
  for (const order of orders) {
    notices.push({
      id: `order-${order.id}`,
      text: `Assignment “${order.title}” is ${order.status.replaceAll("_", " ")}.`,
      time: order.created_at,
      read: false,
    });
  }
  for (const tx of transactions) {
    notices.push({
      id: `transaction-${tx.id}`,
      text: `${tx.type === "refund" ? "Refund" : tx.type === "topup" ? "Wallet top-up" : "Assignment payment"}: ₦${Number(tx.amount).toLocaleString()}.`,
      time: tx.created_at,
      read: false,
    });
  }
  for (const message of staffMessages) {
    notices.push({
      id: `message-${message.id}`,
      text: `${message.sender_name || "Support"}: ${message.body.slice(0, 80)}`,
      time: message.created_at,
      read: false,
    });
  }
  return notices.sort((a, b) => +new Date(b.time) - +new Date(a.time)).slice(0, 40);
}

export function useClaudeBackend() {
  return useContext(ClaudeBackendContext);
}