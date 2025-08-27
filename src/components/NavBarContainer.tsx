"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import NavBarUI from "./NavBarUI";
import { toast } from "react-toastify";
import { useMe } from "@/app/hook/useMe";

export default function NavbarContainer() {
  const router = useRouter();
  const { me, isLoading, refresh, logout } = useMe();

  const handleLogout = useCallback(async () => {
    try {
      // logout dari hook: panggil backend /api/auth/logout,
      // signOut NextAuth, dan mutate state -> null
      await logout();
      // (opsional) revalidate manual kalau perlu
      await refresh();
      router.replace("/login"); // samakan dengan link di NavBarUI
      toast.success("You’ve been logged out.");
    } catch (e: any) {
      const msg = e?.message ?? "Logout failed. Please try again.";
      toast.error(msg);
      console.error(e);
    }
  }, [logout, refresh, router]);

  // Map hanya field yang dipakai UI
  const user = me ? { name: me.name, role: me.role } : null;

  return <NavBarUI user={user} loading={isLoading} onLogout={handleLogout} />;
}