"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { menuItem } from "@/lib/menuItems";

export default function HomeClient() {
  const pathname = usePathname(); // get current URL path

  return (
    <div className="w-full">
      {/* Menu */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        {menuItem.map((menu) => (
          <Link
            key={menu.id}
            href={menu.path}
            className={`flex flex-col items-center justify-center p-6 rounded-2xl shadow-md border transition-all duration-200 
              ${
                pathname === menu.path
                  ? "bg-green-600 text-white border-green-700 shadow-lg scale-105"
                  : "bg-white text-green-900 hover:bg-green-50 border-gray-200"
              }
            `}
          >
            <h2 className="text-base font-semibold">{menu.name}</h2>
            {/* <p className="text-xs opacity-80">{menu.path}</p> */}
          </Link>
        ))}
      </div>
    </div>
  );
}