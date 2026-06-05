"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  MessageSquare,
  ChevronRight,
  CheckCircle,
} from "lucide-react";
import { useSettings } from "@/context/SettingsContext";

export default function ContactPage() {
  const { settings } = useSettings();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;

    setLoading(true);
    // Simulate API request
    setTimeout(() => {
      setLoading(false);
      setSent(true);
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-background pt-28 pb-20 px-4 md:px-16 max-w-[1280px] mx-auto text-on-surface">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-on-surface/50 mb-10 font-medium">
        <Link href="/" className="hover:text-primary transition-colors">Home</Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-on-surface">Contact Us</span>
      </div>

      <div className="mb-14">
        <span className="text-xs font-semibold tracking-widest text-primary uppercase mb-2 block">
          REACH OUT
        </span>
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">Contact Our Concierge</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Info Column */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          {/* Address */}
          <div className="bg-surface/30 border border-white/5 p-6 rounded-2xl flex gap-4 items-start shadow-md">
            <div className="p-3 bg-primary/10 text-primary rounded-xl border border-primary/20 flex-shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-base mb-1">Our Location</h4>
              <p className="text-sm text-on-surface/65 font-light leading-relaxed">
                {settings.address}
              </p>
            </div>
          </div>

          {/* Contact Details */}
          <div className="bg-surface/30 border border-white/5 p-6 rounded-2xl flex gap-4 items-start shadow-md">
            <div className="p-3 bg-primary/10 text-primary rounded-xl border border-primary/20 flex-shrink-0">
              <Phone className="w-5 h-5" />
            </div>
            <div className="flex flex-col w-full">
              <h4 className="font-bold text-base mb-2">Instant Direct Lines</h4>
              <div className="flex flex-col gap-2">
                {settings.contactNumber.split(",").map((num) => {
                  const cleaned = num.trim();
                  if (!cleaned) return null;
                  return (
                    <a key={cleaned} href={`tel:${cleaned.replace(/\s+/g, "")}`} className="hover:text-primary transition-colors text-sm text-on-surface/65 font-light leading-none block">
                      Call: {cleaned}
                    </a>
                  );
                })}
                {settings.whatsappNumber.split(",").map((num) => {
                  const cleaned = num.trim();
                  if (!cleaned) return null;
                  return (
                    <a key={cleaned} href={`https://wa.me/${cleaned.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors text-sm text-on-surface/65 font-light leading-none block">
                      WhatsApp: {cleaned.startsWith("+") || cleaned.length > 11 ? "" : "+"}{cleaned}
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Email */}
          <div className="bg-surface/30 border border-white/5 p-6 rounded-2xl flex gap-4 items-start shadow-md">
            <div className="p-3 bg-primary/10 text-primary rounded-xl border border-primary/20 flex-shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div className="flex flex-col w-full">
              <h4 className="font-bold text-base mb-2">Electronic Support</h4>
              <div className="flex flex-col gap-2">
                {settings.email.split(",").map((em) => {
                  const cleaned = em.trim();
                  if (!cleaned) return null;
                  return (
                    <a key={cleaned} href={`mailto:${cleaned}`} className="hover:text-primary transition-colors text-sm text-on-surface/65 font-light block">
                      {cleaned}
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Hours */}
          <div className="bg-surface/30 border border-white/5 p-6 rounded-2xl flex gap-4 items-start shadow-md">
            <div className="p-3 bg-primary/10 text-primary rounded-xl border border-primary/20 flex-shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-base mb-1">Opening Hours</h4>
              <p className="text-sm text-on-surface/65 font-light leading-relaxed">
                {settings.openingHours}
              </p>
            </div>
          </div>
        </div>

        {/* Form Column */}
        <div className="lg:col-span-2">
          <div className="bg-surface/30 backdrop-blur-xl border border-white/5 p-6 md:p-10 rounded-3xl shadow-xl">
            <h3 className="text-2xl font-bold mb-2">Send a Message</h3>
            <p className="text-xs text-on-surface/50 mb-6 font-medium uppercase tracking-wider">
              We respond to inquiries within 2 hours
            </p>

            <AnimatePresence mode="wait">
              {sent ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="text-center py-10"
                >
                  <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-4" />
                  <h4 className="text-xl font-bold mb-2">Message Transmitted!</h4>
                  <p className="text-sm text-on-surface/60 max-w-xs mx-auto mb-6">
                    Our concierge has received your transmission and will follow up shortly.
                  </p>
                  <button
                    onClick={() => setSent(false)}
                    className="text-primary hover:underline text-sm font-bold"
                  >
                    Send another message
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Name */}
                    <div className="flex flex-col gap-2">
                      <label className="text-xs uppercase font-bold tracking-wider text-on-surface/50">Your Name</label>
                      <input
                        type="text"
                        required
                        placeholder="Enter your name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-on-surface text-sm"
                      />
                    </div>

                    {/* Email */}
                    <div className="flex flex-col gap-2">
                      <label className="text-xs uppercase font-bold tracking-wider text-on-surface/50">Your Email</label>
                      <input
                        type="email"
                        required
                        placeholder="Enter your email address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-on-surface text-sm"
                      />
                    </div>
                  </div>

                  {/* Subject */}
                  <div className="flex flex-col gap-2">
                    <label className="text-xs uppercase font-bold tracking-wider text-on-surface/50">Subject</label>
                    <input
                      type="text"
                      placeholder="What is this regarding?"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-on-surface text-sm"
                    />
                  </div>

                  {/* Message */}
                  <div className="flex flex-col gap-2">
                    <label className="text-xs uppercase font-bold tracking-wider text-on-surface/50">Message</label>
                    <textarea
                      required
                      rows={5}
                      placeholder="Type your message details here..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-on-surface text-sm resize-none"
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row items-center gap-4 mt-2">
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full sm:w-auto flex items-center justify-center gap-2 bg-primary hover:bg-primary/95 text-white font-bold py-3.5 px-8 rounded-xl transition-all shadow-lg active:scale-95 disabled:opacity-50 text-sm"
                    >
                      {loading ? (
                        <span>Transmitting...</span>
                      ) : (
                        <>
                          <span>Transmit Message</span>
                          <Send className="w-4 h-4" />
                        </>
                      )}
                    </button>

                    {settings.whatsappNumber.split(",").map((num, idx) => {
                      const cleaned = num.trim();
                      if (!cleaned) return null;
                      return (
                        <a
                          key={cleaned}
                          href={`https://wa.me/${cleaned.replace(/\D/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white/5 border border-white/10 hover:bg-white/10 text-on-surface font-bold py-3.5 px-8 rounded-xl transition-all active:scale-95 text-sm"
                        >
                          <MessageSquare className="w-4.5 h-4.5 text-green-400" />
                          <span>
                            {settings.whatsappNumber.split(",").filter(Boolean).length > 1
                              ? `Instant WhatsApp Chat Line ${idx + 1}`
                              : "Instant WhatsApp Chat"}
                          </span>
                        </a>
                      );
                    })}
                  </div>
                </form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
