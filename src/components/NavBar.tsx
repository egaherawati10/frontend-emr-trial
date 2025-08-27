"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { menuItem } from "@/lib/menuItems";

export default function Navbar() {
  const pathname = usePathname() ?? "/";
  const [isOpen, setIsOpen] = useState(false);

  // Close mobile menu whenever the route changes
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Consider parent routes active (e.g., /patients highlights /patients/123)
  const isActive = (path: string) => {
    if (path === "/") return pathname === "/";
    return pathname === path || pathname.startsWith(path + "/");
  };

  return (
    <nav
      className="sticky top-0 z-50 bg-gradient-to-r from-green-50 to-white text-green-900 shadow-md border-b border-green-100"
      role="navigation"
      aria-label="Primary"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo / Brand */}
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
            />
            <span className="sr-only">Hera Clinic</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-2">
            {menuItem.map((menu) => (
              <Link
                key={menu.id}
                href={menu.path}
                prefetch
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-green-700 focus:ring-offset-2 focus:ring-offset-white ${
                  isActive(menu.path)
                    ? "bg-white text-green-900"
                    : "hover:bg-green-800 hover:text-white"
                }`}
              >
                {menu.name}
              </Link>
            ))}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden inline-flex items-center justify-center rounded-md p-2 hover:bg-green-100 focus:outline-none focus:ring-2 focus:ring-green-700"
            onClick={() => setIsOpen((o) => !o)}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            aria-label={isOpen ? "Close menu" : "Open menu"}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      <div id="mobile-menu" className={`md:hidden ${isOpen ? "block" : "hidden"}`}>
        <div className="bg-green-600 text-white px-4 pt-2 pb-3 space-y-2">
          {menuItem.map((menu) => (
            <Link
              key={menu.id}
              href={menu.path}
              className={`block px-3 py-2 rounded-md text-base font-medium transition-colors duration-200 ${
                isActive(menu.path)
                  ? "bg-white text-green-700"
                  : "hover:bg-green-500"
              }`}
            >
              {menu.name}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}