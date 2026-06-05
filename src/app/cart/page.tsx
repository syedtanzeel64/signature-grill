"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  ArrowLeft,
  Flame,
  Info,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useSettings } from "@/context/SettingsContext";

export default function CartPage() {
  const { cart, cartTotal, updateQuantity, removeFromCart, itemCount } = useCart();
  const { settings } = useSettings();

  // Pricing constants (can be dynamically updated from settings later)
  const deliveryCharge = 0.00;
  const taxRate = 0.00; // No GST
  const tax = 0.00;
  const grandTotal = cartTotal;

  const totalKcal = 0;

  return (
    <div className="min-h-screen bg-background pt-28 pb-20 px-4 md:px-16 max-w-[1280px] mx-auto text-on-surface">
      <div className="mb-10">
        <span className="text-xs font-semibold tracking-widest text-primary uppercase mb-2 block">
          YOUR SELECTIONS
        </span>
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">Shopping Cart</h1>
      </div>

      {itemCount === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-20 bg-surface/35 backdrop-blur-xl border border-white/10 rounded-3xl max-w-2xl mx-auto shadow-2xl"
        >
          <ShoppingBag className="w-16 h-16 text-primary/30 mx-auto mb-6" />
          <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
          <p className="text-sm text-on-surface/50 mb-8 max-w-sm mx-auto">
            Explore our curated culinary collection and add chef-crafted gourmet bites to your order!
          </p>
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 bg-primary hover:bg-primary/95 text-white font-bold px-8 py-3.5 rounded-full transition-all active:scale-95 shadow-lg"
          >
            <ArrowLeft className="w-4.5 h-4.5" />
            <span>Browse Menu</span>
          </Link>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Side: Cart Items List */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            {cart.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-surface/30 backdrop-blur-xl border border-white/5 p-5 rounded-2xl flex items-center gap-5 shadow-lg relative group"
              >
                {/* Product Thumbnail */}
                <div className="w-20 md:w-24 aspect-square relative rounded-xl overflow-hidden flex-shrink-0 bg-surface">
                  <Image
                    src={item.image || "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=600"}
                    alt={item.name}
                    fill
                    className="object-cover"
                  />
                </div>

                {/* Info */}
                <div className="flex-grow flex flex-col justify-between h-full min-w-0">
                  <div>
                    <h3 className="font-bold text-base md:text-lg text-on-surface truncate pr-6">
                      {item.name}
                    </h3>
                    <div className="flex items-center gap-3 mt-1 text-xs text-on-surface/50">
                    </div>
                  </div>

                  {/* Quantity Controller & Price */}
                  <div className="flex justify-between items-center mt-4">
                    <div className="flex items-center gap-3.5 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="text-on-surface/60 hover:text-on-surface transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-bold text-sm w-4 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="text-on-surface/60 hover:text-on-surface transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="font-extrabold text-sm md:text-base text-primary">
                      {settings.currency}{(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Remove Button */}
                <button
                  onClick={() => removeFromCart(item.id)}
                  className="absolute top-4 right-4 text-on-surface/30 hover:text-red-400 transition-colors"
                  aria-label="Remove item"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </motion.div>
            ))}

            <Link
              href="/menu"
              className="inline-flex items-center gap-2 text-primary font-bold text-sm hover:underline mt-4 self-start"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Continue Ordering</span>
            </Link>
          </div>

          {/* Right Side: Order Summary Card */}
          <div className="lg:col-span-1">
            <div className="bg-surface/35 backdrop-blur-xl border border-white/10 p-6 md:p-8 rounded-3xl shadow-2xl flex flex-col justify-between sticky top-28">
              <h2 className="text-xl font-bold mb-6 pb-4 border-b border-white/5">Order Summary</h2>

              <div className="flex flex-col gap-4 mb-6">
                <div className="flex justify-between text-sm text-on-surface/60 font-medium">
                  <span>Cart Items ({itemCount})</span>
                  <span>{settings.currency}{cartTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Total */}
              <div className="border-t border-white/5 pt-5 mb-8 flex justify-between items-baseline">
                <span className="text-base font-bold">Estimated Grand Total</span>
                <span className="text-2xl font-extrabold text-primary">{settings.currency}{grandTotal.toFixed(2)}</span>
              </div>

              {/* Security Banner */}
              <div className="flex items-start gap-2.5 p-3.5 bg-white/5 border border-white/5 rounded-2xl mb-8">
                <Info className="w-4.5 h-4.5 text-primary flex-shrink-0 mt-0.5" />
                <p className="text-xs text-on-surface/50 leading-normal">
                  Orders will be saved in our registry and compiled into a precise manifest for WhatsApp checkout.
                </p>
              </div>

              {/* Checkout CTA */}
              <Link
                href="/checkout"
                className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary/95 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-primary/20 active:scale-95 group"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4.5 h-4.5 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
