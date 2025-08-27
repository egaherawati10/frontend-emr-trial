"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState, useCallback, useId } from "react";
import { usePathname } from "next/navigation";
import { ChevronDown, LogOut, User as UserIcon } from "lucide-react";
import { toast } from "react-toastify";

type User = { name: string; role: string };

type NavbarProps = {
  user?: User | null;
  onLogout?: () => Promise<void> | void;
  loading?: boolean;
};

export default function NavBarUI({ user, onLogout, loading }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const menuId = useId();

  // Tutup menu saat route berubah
  useEffect(() => { setMenuOpen(false); }, [pathname]);

  // Klik di luar & ESC → tutup menu
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const onEsc = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onEsc);
    };
  }, []);

  const handleLogout = useCallback(async () => {
    try {
      await onLogout?.();
      setMenuOpen(false);
      toast.success("You have been logged out.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Logout failed. Please try again.";
      toast.error(msg);
    }
  }, [onLogout]);

  return (
    <nav className="bg-gradient-to-r from-green-50 to-white text-green-900 shadow-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Left: Logo */}
          <Link
            href="/"
            className="flex items-center gap-3 font-bold tracking-wide"
            aria-label="Hera Clinic home"
          >
            <Image
              src="/logo.png"
              alt="Hera Clinic Logo"
              width={112}
              height={60}
              className="h-20 w-[112px]"
              priority
              sizes="(max-width: 640px) 112px, 112px"
            />
          </Link>

          {/* Right controls */}
          <div className="flex items-center gap-3">
            {/* Loading state */}
            {loading && (
              <div className="h-8 w-24 rounded-md bg-green-100 animate-pulse" aria-hidden="true" />
            )}

            {/* Guest */}
            {!loading && !user && (
              <Link
                href="/login"
                className="rounded-md bg-green-700 px-3 py-2 text-sm font-medium text-white hover:bg-green-800"
                aria-label="Sign in"
              >
                Sign in
              </Link>
            )}

            {/* Logged-in */}
            {!loading && user && (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen(v => !v)}
                  className="flex items-center gap-3 rounded-md px-2 py-1.5 hover:bg-green-100 focus:outline-none focus:ring-2 focus:ring-green-600"
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  aria-controls={menuOpen ? menuId : undefined}
                >
                  <div className="hidden text-left sm:block leading-tight">
                    <div className="text-sm font-semibold truncate max-w-[180px]">
                      {user.name}
                    </div>
                    <div className="text-[11px] uppercase tracking-wide text-green-700">
                      {user.role}
                    </div>
                  </div>
                  <ChevronDown size={16} className="hidden sm:block" aria-hidden="true" />
                </button>

                {menuOpen && (
                  <div
                    id={menuId}
                    role="menu"
                    className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-xl border border-green-100 bg-white shadow-lg"
                  >
                    <Link
                      href="/profile"
                      className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-green-50"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                    >
                      <UserIcon size={16} aria-hidden="true" /> Profile
                    </Link>

                    <button
                      type="button"
                      className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm hover:bg-green-50"
                      role="menuitem"
                      onClick={handleLogout}
                    >
                      <LogOut size={16} aria-hidden="true" /> Logout
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}