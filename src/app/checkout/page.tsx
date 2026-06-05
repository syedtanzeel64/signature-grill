"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingBag,
  Send,
  ArrowLeft,
  Info,
  CheckCircle,
  ExternalLink,
} from "lucide-react";
import { useCart } from "@/context/CartContext";

export default function CheckoutPage() {
  const { cart, cartTotal, itemCount, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [waLinks, setWaLinks] = useState<{ number: string; url: string }[]>([]);

  // Form Fields
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  // Site settings for calculation
  const [settings, setSettings] = useState({
    whatsappNumber: "919876543210",
    deliveryCharge: 50.00,
    taxRate: 0.05,
    currency: "₹",
  });

  // Fetch settings on mount
  useEffect(() => {
    async function fetchSettings() {
      try {
        const res = await fetch("/api/settings");
        const data = await res.json();
        if (data.success && data.settings) {
          setSettings({
            whatsappNumber: data.settings.whatsappNumber || "919876543210",
            deliveryCharge: Number(data.settings.deliveryCharge),
            taxRate: Number(data.settings.taxRate),
            currency: data.settings.currency || "₹",
          });
        }
      } catch (err) {
        console.error("Failed to fetch settings, using placeholders:", err);
      }
    }
    fetchSettings();
  }, []);

  const deliveryCharge = 0.00;
  const tax = 0.00;
  const grandTotal = cartTotal;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !address) return;

    setLoading(true);
    try {
      // 1. Save Order to Database via API
      const orderData = {
        customerName: name,
        customerPhone: phone,
        customerAddress: address,
        items: cart.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          kcal: item.kcal,
          image: item.image,
        })),
        subtotal: cartTotal,
        deliveryCharge,
        tax,
        total: grandTotal,
        notes,
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      });

      const data = await res.json();

      if (!data.success) {
        throw new Error(data.error || "Failed to register order in DB");
      }

      // 2. Build WhatsApp Message
      const currencySymbol = settings.currency;
      let orderListText = "";
      cart.forEach((item) => {
        orderListText += `• ${item.quantity} x ${item.name} (${currencySymbol}${(item.price * item.quantity).toFixed(2)})\n`;
      });

      const message =
        `🍔 *NEW SIGNATURE GRILL ORDER* 🍔\n` +
        `-----------------------------------------\n` +
        `*Customer Details:*\n` +
        `• Name: ${name}\n` +
        `• Phone: ${phone}\n` +
        `• Address: ${address}\n` +
        (notes ? `• Special Notes: ${notes}\n` : "") +
        `-----------------------------------------\n` +
        `*Order Items:*\n` +
        orderListText +
        `-----------------------------------------\n` +
        `*Payment Summary:*\n` +
        `• Subtotal: ${currencySymbol}${cartTotal.toFixed(2)}\n` +
        `• *Grand Total: ${currencySymbol}${grandTotal.toFixed(2)}*\n` +
        `-----------------------------------------\n` +
        `Thank you for ordering with Signature Grill! Please press send to transmit details to our chef.`;

      const encodedText = encodeURIComponent(message);
      const waNumbers = settings.whatsappNumber.split(",").map(n => n.trim()).filter(Boolean);
      const links = waNumbers.map((num) => {
        const cleanPhone = num.replace(/\D/g, "");
        return {
          number: num,
          url: `https://wa.me/${cleanPhone}?text=${encodedText}`
        };
      });

      setWaLinks(links);
      setSuccess(true);
      clearCart();

      // Attempt immediate redirect in new window if only one number is configured
      if (links.length === 1) {
        window.open(links[0].url, "_blank");
      }
    } catch (err) {
      console.error(err);
      alert("Order placement failed. Check database details.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-background pt-28 pb-20 px-4 flex items-center justify-center text-on-surface">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-surface/35 backdrop-blur-2xl border border-white/10 p-8 md:p-12 rounded-3xl max-w-lg w-full text-center shadow-2xl"
        >
          <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-6 animate-pulse" />
          <h1 className="text-3xl font-extrabold mb-4">Order Placed in DB!</h1>
          <p className="text-sm text-on-surface/70 mb-8 leading-relaxed">
            Your gourmet order has been logged successfully. To finalize prep and initiate immediate chef assembly, send the order manifest to our kitchen over WhatsApp.
          </p>

          <div className="flex flex-col gap-4">
            {waLinks.map((linkObj, index) => (
              <a
                key={linkObj.number}
                href={linkObj.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-green-500/20 active:scale-95 text-lg"
              >
                <span>
                  {waLinks.length > 1
                    ? `Transmit to WhatsApp Line ${index + 1} (${linkObj.number})`
                    : "Transmit via WhatsApp"}
                </span>
                <ExternalLink className="w-5 h-5" />
              </a>
            ))}

            <Link
              href="/menu"
              className="text-on-surface/50 hover:text-on-surface font-semibold text-sm transition-colors mt-2"
            >
              Go back to Menu
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pt-28 pb-20 px-4 md:px-16 max-w-[1280px] mx-auto text-on-surface">
      <div className="flex items-center gap-2 text-xs text-on-surface/50 mb-8 font-medium">
        <Link href="/cart" className="hover:text-primary transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Cart
        </Link>
      </div>

      <div className="mb-10">
        <span className="text-xs font-semibold tracking-widest text-primary uppercase mb-2 block">
          FINALIZE DETAILS
        </span>
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">Checkout</h1>
      </div>

      {itemCount === 0 ? (
        <div className="text-center py-20 bg-surface/20 border border-white/5 rounded-3xl max-w-xl mx-auto">
          <ShoppingBag className="w-12 h-12 text-primary/30 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Checkout is empty</h2>
          <p className="text-sm text-on-surface/50 mb-6">You have no items in your cart to checkout.</p>
          <Link href="/menu" className="bg-primary text-white px-6 py-2.5 rounded-full font-bold">
            Browse Menu
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2">
            <form
              onSubmit={handleSubmit}
              className="bg-surface/30 backdrop-blur-xl border border-white/5 p-6 md:p-10 rounded-3xl shadow-xl flex flex-col gap-6"
            >
              <h2 className="text-2xl font-bold mb-2 border-b border-white/5 pb-4">Delivery Coordinates</h2>

              {/* Customer Name */}
              <div className="flex flex-col gap-2">
                <label className="text-xs uppercase font-bold tracking-wider text-on-surface/50">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="Enter your first and last name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-on-surface text-sm"
                />
              </div>

              {/* Customer Phone */}
              <div className="flex flex-col gap-2">
                <label className="text-xs uppercase font-bold tracking-wider text-on-surface/50">Phone Number</label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. +91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-on-surface text-sm"
                />
              </div>

              {/* Delivery Address */}
              <div className="flex flex-col gap-2">
                <label className="text-xs uppercase font-bold tracking-wider text-on-surface/50">Delivery Address</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Apartment, Street Name, Landmark, City, Pincode"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-on-surface text-sm resize-none"
                />
              </div>

              {/* Special Notes */}
              <div className="flex flex-col gap-2">
                <label className="text-xs uppercase font-bold tracking-wider text-on-surface/50">Kitchen Instructions (Optional)</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Make it extra spicy, No onions, Leave at the door"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-on-surface text-sm resize-none"
                />
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-4 flex items-center justify-center gap-2 bg-primary hover:bg-primary/95 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-primary/20 active:scale-95 disabled:opacity-50 text-base"
              >
                {loading ? (
                  <span>Processing Order...</span>
                ) : (
                  <>
                    <span>Place Order & Open WhatsApp</span>
                    <Send className="w-4.5 h-4.5" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Pricing Breakdowns */}
          <div className="lg:col-span-1">
            <div className="bg-surface/35 backdrop-blur-xl border border-white/10 p-6 md:p-8 rounded-3xl shadow-2xl flex flex-col justify-between sticky top-28">
              <h2 className="text-xl font-bold mb-6 pb-4 border-b border-white/5">Order Manifest</h2>

              {/* Cart List Preview */}
              <div className="flex flex-col gap-4 mb-8 max-h-[220px] overflow-y-auto pr-2 scrollbar-none">
                {cart.map((item) => (
                  <div key={item.id} className="flex justify-between items-center text-sm font-medium gap-3">
                    <span className="text-on-surface/80 truncate">
                      {item.quantity} x {item.name}
                    </span>
                    <span className="text-on-surface flex-shrink-0">
                      {settings.currency}{(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-4 mb-6 pt-4 border-t border-white/5">
                <div className="flex justify-between text-sm text-on-surface/60 font-medium">
                  <span>Subtotal</span>
                  <span>{settings.currency}{cartTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Grand Total */}
              <div className="border-t border-white/5 pt-5 mb-8 flex justify-between items-baseline">
                <span className="text-base font-bold">Grand Total</span>
                <span className="text-2xl font-extrabold text-primary">
                  {settings.currency}{grandTotal.toFixed(2)}
                </span>
              </div>

              {/* Info alert */}
              <div className="flex items-start gap-2.5 p-3.5 bg-white/5 border border-white/5 rounded-2xl">
                <Info className="w-4.5 h-4.5 text-primary flex-shrink-0 mt-0.5" />
                <p className="text-xs text-on-surface/50 leading-normal">
                  Orders placed here will immediately be stored in our records and direct you to WhatsApp to complete dispatch.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
