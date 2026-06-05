"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Scale, ChevronRight } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";

export default function TermsOfServicePage() {
  const { settings, loading } = useSettings();

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  return (
    <div className="min-h-screen bg-background pt-28 pb-20 px-4 md:px-16 max-w-[1280px] mx-auto text-on-surface">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-on-surface/50 mb-10 font-medium">
        <Link href="/" className="hover:text-primary transition-colors">Home</Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-on-surface">Terms of Service</span>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[300px] text-on-surface/50">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
          <span className="text-xs uppercase font-bold tracking-widest font-mono">Loading legal files...</span>
        </div>
      ) : (
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeIn}
          className="max-w-3xl mx-auto"
        >
          {/* Header */}
          <div className="text-center mb-12">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary mx-auto mb-6 border border-primary/20 shadow-lg shadow-primary/5">
              <Scale className="w-8 h-8" />
            </div>
            <span className="text-xs font-semibold tracking-widest text-primary uppercase mb-2 block font-mono">
              LEGAL PREFERENCES
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">Terms of Service</h1>
          </div>

          {/* Terms Text Container */}
          <div className="bg-surface/30 backdrop-blur-xl border border-white/5 p-8 md:p-12 rounded-3xl shadow-xl">
            <p className="text-base text-on-surface/80 leading-relaxed font-light whitespace-pre-line">
              {settings.termsOfService}
            </p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
