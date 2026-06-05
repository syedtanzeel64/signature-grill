"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Sparkles,
  Award,
  ShieldCheck,
  Flame,
  Leaf,
  Heart,
  ChevronRight,
  ArrowRight,
} from "lucide-react";

export default function AboutPage() {
  const fadeIn = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8 } },
  };

  return (
    <div className="min-h-screen bg-background pt-28 pb-20 px-4 md:px-16 max-w-[1280px] mx-auto text-on-surface">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-on-surface/50 mb-10 font-medium">
        <Link href="/" className="hover:text-primary transition-colors">Home</Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-on-surface">Our Story</span>
      </div>

      {/* Hero Section */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeIn}
        className="text-center max-w-3xl mx-auto mb-20"
      >
        <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold tracking-widest uppercase mb-6">
          <Sparkles className="w-3.5 h-3.5" /> GOURMET PHILOSOPHY
        </span>
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight">
          Crafting Culinary Art for the Modern Palette
        </h1>
        <p className="text-lg text-on-surface/75 font-light leading-relaxed">
          At Signature Grill, we believe fast food doesn't have to mean compromises. We've combined the velocity of quick service with the rigor of fine-dining, delivering chef-crafted masterpieces direct to your doorstep.
        </p>
      </motion.div>

      {/* Grid: Image and Text */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center mb-24">
        <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-surface/30 border border-white/10 shadow-2xl p-2">
          <div className="w-full h-full relative rounded-2xl overflow-hidden">
            <Image
              src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=800"
              alt="Kitchen prep"
              fill
              className="object-cover"
            />
          </div>
        </div>

        <div>
          <span className="text-xs font-semibold tracking-widest text-primary uppercase mb-2 block font-mono">
            THE COMMITTED TEAM
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold mb-6 tracking-tight">
            Slow Food, Made Fast
          </h2>
          <p className="text-base text-on-surface/75 mb-6 leading-relaxed font-light">
            Every patty we press is 100% premium grain-fed beef. Every pizza crust we bake is proofed for 48 hours to develop its distinct airy leopard crust. Our spice blends are toasted and ground in-house, creating deep, complex flavors that leave a lasting impression.
          </p>
          <p className="text-base text-on-surface/75 mb-8 leading-relaxed font-light">
            We've digitized our delivery process directly through WhatsApp, eliminating intermediaries to ensure your food goes from the kitchen grill directly to your table, piping hot.
          </p>

          <Link
            href="/menu"
            className="inline-flex items-center gap-2 bg-primary hover:bg-primary/95 text-white font-bold px-8 py-3.5 rounded-full transition-all active:scale-95 shadow-lg shadow-primary/20"
          >
            <span>Explore Menu</span>
            <ArrowRight className="w-4.5 h-4.5" />
          </Link>
        </div>
      </div>

      {/* Values Grid */}
      <div className="border-t border-white/5 pt-20 mb-24">
        <div className="text-center mb-16">
          <span className="text-xs font-semibold tracking-widest text-primary uppercase mb-2 block font-mono">
            OUR CORE TENEETS
          </span>
          <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">Our Quality Benchmarks</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-surface/30 border border-white/5 p-8 rounded-3xl shadow-lg hover:border-primary/20 transition-all">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-6 border border-primary/20">
              <Leaf className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">100% Fresh & Organic</h3>
            <p className="text-sm text-on-surface/60 leading-relaxed font-light">
              We source our greens from certified hydroponic local farms, avoiding pesticides and preserving flavor and crispness.
            </p>
          </div>

          <div className="bg-surface/30 border border-white/5 p-8 rounded-3xl shadow-lg hover:border-primary/20 transition-all">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-6 border border-primary/20">
              <Flame className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">Chef-Level Mastery</h3>
            <p className="text-sm text-on-surface/60 leading-relaxed font-light">
              Our recipes are engineered by fine-dining veterans, translating luxury tasting notes into accessible comfort fast-food.
            </p>
          </div>

          <div className="bg-surface/30 border border-white/5 p-8 rounded-3xl shadow-lg hover:border-primary/20 transition-all">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-6 border border-primary/20">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">Sustained Ecology</h3>
            <p className="text-sm text-on-surface/60 leading-relaxed font-light">
              Our packaging is 100% biodegradable and zero-plastic, designed to lock in heat without harming the planet.
            </p>
          </div>
        </div>
      </div>

      {/* Chef Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <div>
          <span className="text-xs font-semibold tracking-widest text-primary uppercase mb-2 block font-mono">
            CULINARY COMPASS
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold mb-6 tracking-tight">
            Curated by Our Head Chef
          </h2>
          <p className="text-base text-on-surface/75 mb-6 leading-relaxed font-light">
            With over 15 years of kitchen leadership in five-star hotels, our Head Chef founded Signature Grill to bridge the gap between street comfort-foods and elite culinary precision.
          </p>
          <blockquote className="border-l-2 border-primary pl-4 italic text-sm text-on-surface/70 mb-6 py-1">
            "Food is a sensory landscape. Fast food should excite the tongue, spark curiosity, and feed the soul just like any multi-course degustation."
          </blockquote>
          <p className="text-xs font-bold font-mono tracking-widest text-primary uppercase">Head Chef • Founder</p>
        </div>

        <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-surface/30 border border-white/10 shadow-2xl p-2">
          <div className="w-full h-full relative rounded-2xl overflow-hidden">
            <Image
              src="https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&q=80&w=800"
              alt="Chef cooking"
              fill
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
