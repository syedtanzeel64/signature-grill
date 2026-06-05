"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, ArrowRight } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useSettings } from "@/context/SettingsContext";

export default function CartSummary() {
  const pathname = usePathname();
  const { cart, cartTotal, itemCount } = useCart();
  const { settings } = useSettings();

  // Do not show on cart, checkout, or admin pages
  const hiddenRoutes = ["/cart", "/checkout", "/admin"];
  const isHidden = hiddenRoutes.some((route) => pathname.startsWith(route));

  if (isHidden || itemCount === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-[500px]"
      >
        <div className="bg-surface/80 backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_8px_32px_0_rgba(255,107,0,0.15)] p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative p-2.5 bg-primary/20 rounded-xl border border-primary/30">
              <ShoppingBag className="w-5 h-5 text-primary" />
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-primary text-white text-xs font-bold rounded-full flex items-center justify-center border border-surface shadow-md">
                {itemCount}
              </span>
            </div>
            <div>
              <p className="text-xs text-on-surface/50 font-medium">Your Order</p>
              <p className="text-base font-bold text-on-surface">
                {settings.currency}{cartTotal.toFixed(2)}
              </p>
            </div>
          </div>

          <Link
            href="/cart"
            className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-5 py-3 rounded-xl font-bold transition-all shadow-[0_4px_12px_rgba(255,107,0,0.3)] hover:shadow-[0_4px_20px_rgba(255,107,0,0.5)] active:scale-95 group text-sm"
          >
            <span>View Cart</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
