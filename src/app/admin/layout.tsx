"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Grid,
  Layers,
  Settings,
  LogOut,
  Menu,
  X,
  Sparkles,
} from "lucide-react";
import { useSettings } from "@/context/SettingsContext";

const sidebarLinks = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/categories", label: "Categories", icon: Grid },
  { href: "/admin/products", label: "Products", icon: Layers },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { settings } = useSettings();
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isLoginPage = pathname === "/admin/login";

  // Check auth status
  useEffect(() => {
    if (isLoginPage) {
      setLoading(false);
      return;
    }

    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (data.success) {
          setAuthorized(true);
        } else {
          router.push("/admin/login");
        }
      } catch (err) {
        router.push("/admin/login");
      } finally {
        setLoading(false);
      }
    }

    checkAuth();
  }, [pathname, isLoginPage, router]);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-on-surface">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs uppercase font-bold tracking-widest text-on-surface/50">Verifying session...</span>
        </div>
      </div>
    );
  }

  // Render Login page without Sidebar
  if (isLoginPage) {
    return <>{children}</>;
  }

  // If not authorized and page loading is done, do not render layout to prevent flash of content
  if (!authorized) {
    return null;
  }

  return (
    <div className="min-h-screen bg-black text-on-surface flex">
      {/* 1. Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-white/10 bg-surface/20 backdrop-blur-xl p-6 justify-between flex-shrink-0 sticky top-0 h-screen">
        <div className="flex flex-col gap-10">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-extrabold tracking-tighter text-xl">
            {settings.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt={settings.restaurantName}
                className="h-8 w-auto object-contain max-w-[150px]"
              />
            ) : (
              <>
                <Sparkles className="w-5 h-5 text-primary" />
                <span>{settings.restaurantName.toUpperCase()}</span>
              </>
            )}
          </Link>

          {/* Links */}
          <nav className="flex flex-col gap-2">
            {sidebarLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? "bg-primary text-white shadow-lg shadow-primary/20 scale-102"
                      : "text-on-surface/60 hover:text-on-surface hover:bg-white/5"
                  }`}
                >
                  <Icon className="w-4.5 h-4.5" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all text-left"
        >
          <LogOut className="w-4.5 h-4.5" />
          <span>Sign Out</span>
        </button>
      </aside>

      {/* Mobile Top Navbar */}
      <div className="flex flex-col flex-1 min-w-0">
        <header className="lg:hidden flex items-center justify-between h-16 border-b border-white/10 bg-surface/30 backdrop-blur-lg px-6 flex-shrink-0">
          <Link href="/" className="flex items-center gap-2 font-extrabold tracking-tighter text-lg">
            {settings.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt={settings.restaurantName}
                className="h-7 w-auto object-contain max-w-[130px]"
              />
            ) : (
              <>
                <Sparkles className="w-4.5 h-4.5 text-primary" />
                <span>{settings.restaurantName.toUpperCase()}</span>
              </>
            )}
          </Link>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-lg hover:bg-white/5"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </header>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <div className="lg:hidden fixed inset-0 z-40 bg-black/95 backdrop-blur-xl flex flex-col justify-between pt-24 px-8 pb-10">
            <div className="flex flex-col gap-8">
              <nav className="flex flex-col gap-4">
                {sidebarLinks.map((link) => {
                  const Icon = link.icon;
                  const isActive = pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-4 text-2xl font-bold transition-all ${
                        isActive ? "text-primary" : "text-on-surface"
                      }`}
                    >
                      <Icon className="w-6 h-6" />
                      <span>{link.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            <button
              onClick={() => {
                setMobileOpen(false);
                handleLogout();
              }}
              className="flex items-center gap-4 text-2xl font-bold text-red-400 hover:text-red-300 transition-all text-left"
            >
              <LogOut className="w-6 h-6" />
              <span>Sign Out</span>
            </button>
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 p-6 md:p-12 overflow-y-auto min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
