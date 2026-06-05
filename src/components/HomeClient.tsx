"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Star,
  ShoppingBag,
  ArrowRight,
  Sparkles,
  Award,
  ShieldCheck,
  TrendingUp,
  Apple,
  Smartphone,
  Quote,
  CheckCircle,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useSettings } from "@/context/SettingsContext";
import ProductCard from "@/components/ProductCard";

interface Category {
  id: string;
  name: string;
  slug: string;
  image: string;
  sortOrder: number;
  _count?: { products: number };
}

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: any;
  comparePrice: any;
  rating: number;
  reviewsCount: number;
  kcal: number | null;
  badge: string | null;
  images: { url: string }[];
  category: { name: string };
}

interface Testimonial {
  id: string;
  name: string;
  role: string;
  rating: number;
  comment: string;
  initials: string | null;
}

interface Setting {
  restaurantName: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  whatsappNumber: string;
}

interface HomeClientProps {
  settings: Setting;
  categories: Category[];
  featuredProducts: Product[];
  testimonials: Testimonial[];
}

export default function HomeClient({
  settings,
  categories,
  featuredProducts,
  testimonials,
}: HomeClientProps) {
  const { addToCart } = useCart();
  const { settings: siteSettings } = useSettings();

  // Animation variants
  const fadeIn = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } },
  } as const;

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  return (
    <div className="relative overflow-x-hidden text-on-surface bg-background">
      {/* 1. Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-4 md:px-16 overflow-hidden pt-20">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-black/60 z-10"></div>
          {/* Animated Hero Background */}
          <motion.div
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 10, ease: "easeOut" }}
            className="w-full h-full relative"
          >
            <Image
              className="object-cover"
              src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=1920"
              alt="Gourmet Burger Close-up"
              fill
              priority
              quality={90}
            />
          </motion.div>
        </div>

        <div className="relative z-20 text-center max-w-4xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
          >
            <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold tracking-widest uppercase mb-6">
              <Sparkles className="w-3.5 h-3.5" /> Gourmet Fast Food Redefined
            </span>
            <h1 className="text-4xl md:text-7xl font-extrabold mb-6 tracking-tight text-glow leading-[1.1]">
              Taste the <span className="text-primary bg-gradient-to-r from-primary to-orange-400 bg-clip-text text-transparent">{settings.heroTitle.replace("Taste the ", "") || "Real Flavor"}</span>
            </h1>
            <p className="text-lg md:text-2xl text-on-surface/80 mb-10 max-w-2xl mx-auto font-light leading-relaxed">
              {settings.heroSubtitle}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/menu"
                className="w-full sm:w-auto bg-primary text-white px-10 py-4 rounded-full font-bold text-lg hover:bg-primary/95 transition-all shadow-[0_4px_20px_rgba(255,107,0,0.4)] hover:shadow-[0_4px_30px_rgba(255,107,0,0.6)] active:scale-95 text-center"
              >
                Order Now
              </Link>
              <Link
                href="/menu"
                className="w-full sm:w-auto bg-white/5 backdrop-blur-md border border-white/10 hover:bg-white/10 text-on-surface px-10 py-4 rounded-full font-bold text-lg transition-all active:scale-95 text-center"
              >
                Explore Menu
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Ambient Bottom Glow */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[80%] h-[40%] bg-gradient-radial from-primary/15 to-transparent blur-3xl z-10"></div>
      </section>

      {/* 2. Bento Grid Categories */}
      <section className="py-24 px-4 md:px-16 max-w-[1280px] mx-auto">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={fadeIn}
          className="mb-12"
        >
          <span className="text-xs font-semibold tracking-widest text-primary uppercase mb-2 block">CURATED COLLECTIONS</span>
          <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">Explore by Category</h2>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 auto-rows-[180px]"
        >
          {categories.map((category, index) => {
            // Determine grid spans for Stitch-style bento grid variation
            let colSpan = "col-span-1";
            let rowSpan = "row-span-1";
            if (index === 0) {
              colSpan = "col-span-2";
              rowSpan = "row-span-2"; // Featured Category
            } else if (index === 1 || index === 2 || index === 5) {
              colSpan = "col-span-2";
              rowSpan = "row-span-1";
            }

            return (
              <motion.div
                key={category.id}
                variants={fadeIn}
                whileHover={{ y: -6, scale: 1.01 }}
                className={`${colSpan} ${rowSpan} bg-surface/40 backdrop-blur-xl border border-white/5 rounded-2xl overflow-hidden relative group cursor-pointer shadow-lg`}
              >
                <Link href={`/menu?category=${category.slug}`}>
                  <div className="absolute inset-0 z-0">
                    <Image
                      src={category.image}
                      alt={category.name}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-110 brightness-[0.6] group-hover:brightness-[0.4]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
                  </div>

                  <div className="absolute inset-0 z-10 flex flex-col justify-end p-6">
                    <h3 className="text-xl md:text-2xl font-bold text-white group-hover:text-primary transition-colors">
                      {category.name}
                    </h3>
                    <p className="text-xs text-white/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center gap-1 mt-1 font-medium">
                      View Menu <ArrowRight className="w-3.5 h-3.5" />
                    </p>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* 3. Featured Items Section */}
      <section className="py-24 bg-surface/20 border-y border-white/5">
        <div className="px-4 md:px-16 max-w-[1280px] mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={fadeIn}
            className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4"
          >
            <div>
              <span className="text-xs font-semibold tracking-widest text-primary uppercase mb-2 block">SIGNATURE SELECTIONS</span>
              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">Chef's Featured Picks</h2>
            </div>
            <Link
              href="/menu"
              className="text-primary font-bold hover:underline flex items-center gap-2 group text-sm self-start md:self-auto"
            >
              <span>View Full Menu</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1.5" />
            </Link>
          </motion.div>

          {featuredProducts.length === 0 ? (
            <div className="text-center py-12 bg-surface/30 rounded-2xl border border-white/5">
              <p className="text-on-surface/50">No featured items available yet. Add products via Admin panel!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. Our Philosophy / Story Section */}
      <section className="py-24 px-4 md:px-16 max-w-[1280px] mx-auto">
        <div className="flex flex-col lg:flex-row gap-16 items-center">
          <div className="w-full lg:w-1/2 relative">
            <div className="aspect-[4/5] max-w-[450px] mx-auto rounded-3xl overflow-hidden bg-surface/30 border border-white/10 p-2 shadow-2xl">
              <div className="w-full h-full relative rounded-2xl overflow-hidden">
                <Image
                  src="https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&q=80&w=800"
                  alt="Head Chef"
                  fill
                  className="object-cover"
                />
              </div>
            </div>

            {/* Floating Stats Card */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="absolute -bottom-6 -right-2 md:-right-6 bg-surface/90 backdrop-blur-xl border border-white/10 p-6 rounded-2xl max-w-[220px] shadow-2xl flex flex-col gap-4"
            >
              <div>
                <span className="text-3xl font-extrabold text-primary">15+</span>
                <p className="text-xs text-on-surface/60 font-medium">Years of Gastronomic Innovation</p>
              </div>
              <div className="border-t border-white/10 pt-4">
                <span className="text-3xl font-extrabold text-primary">48 Hrs</span>
                <p className="text-xs text-on-surface/60 font-medium">Slow-Fermented Dough Fermentation</p>
              </div>
            </motion.div>
          </div>

          <div className="w-full lg:w-1/2">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeIn}
            >
              <span className="text-xs font-semibold tracking-widest text-primary uppercase mb-2 block">OUR PHILOSOPHY</span>
              <h2 className="text-3xl md:text-5xl font-extrabold mb-8 tracking-tight leading-tight">Redefining Indulgence, One Bite at a Time.</h2>
              <p className="text-base md:text-lg text-on-surface/75 mb-8 leading-relaxed font-light">
                Signature Grill was born from a simple desire: to elevate fast food into a culinary experience. We source only the finest fresh meats, premium mozzarella, and locally harvested produce to craft dishes that are as visually stunning as they are delicious.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10">
                <div className="flex gap-4 items-start group">
                  <div className="p-3 bg-primary/10 rounded-xl text-primary border border-primary/20">
                    <Apple className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-on-surface mb-1">Eco-Conscious</h4>
                    <p className="text-xs text-on-surface/60 leading-normal">100% sustainable food packaging and clean practices.</p>
                  </div>
                </div>

                <div className="flex gap-4 items-start group">
                  <div className="p-3 bg-primary/10 rounded-xl text-primary border border-primary/20">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-on-surface mb-1">Quality Guaranteed</h4>
                    <p className="text-xs text-on-surface/60 leading-normal">Every ingredient is trace-mapped from trusted local farms.</p>
                  </div>
                </div>
              </div>

              <Link
                href="/about"
                className="group inline-flex items-center gap-3 text-white font-bold text-base hover:text-primary transition-colors"
              >
                <span>Learn More about our Journey</span>
                <span className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center group-hover:bg-primary group-hover:border-primary group-hover:text-white transition-all">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 6. Testimonials Section */}
      <section className="py-24 bg-surface/10 border-y border-white/5">
        <div className="px-4 md:px-16 max-w-[1280px] mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeIn}
            className="text-center mb-16"
          >
            <span className="text-xs font-semibold tracking-widest text-primary uppercase mb-2 block">GUEST VOICES</span>
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">What Our Connoisseurs Say</h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, idx) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ y: -4 }}
                className="bg-surface/35 backdrop-blur-xl border border-white/5 p-8 rounded-3xl relative flex flex-col justify-between shadow-lg"
              >
                <div>
                  <Quote className="text-primary/10 absolute top-6 right-6 w-14 h-14 pointer-events-none" />
                  <div className="flex mb-5 text-amber-500">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} className="w-4.5 h-4.5 fill-current" />
                    ))}
                  </div>
                  <p className="text-base italic mb-8 text-on-surface/80 leading-relaxed font-light">
                    "{t.comment}"
                  </p>
                </div>

                <div className="flex items-center gap-4 border-t border-white/5 pt-4 mt-auto">
                  <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-bold text-sm">
                    {t.initials || t.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h5 className="font-bold text-sm text-on-surface">{t.name}</h5>
                    <p className="text-[10px] text-primary tracking-wider uppercase font-semibold font-mono">
                      {t.role}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. WhatsApp Ordering Perks / Mobile App Promo */}
      <section className="py-24 px-4 md:px-16 max-w-[1280px] mx-auto">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          <div className="w-full lg:w-1/2">
            <span className="text-xs font-semibold tracking-widest text-primary uppercase mb-3 block">CONCIERGE ORDERING</span>
            <h2 className="text-3xl md:text-5xl font-extrabold mb-6 tracking-tight leading-tight">Order Instantly via WhatsApp</h2>
            <p className="text-base md:text-lg text-on-surface/75 mb-8 leading-relaxed font-light">
              We've digitized ordering to fit your lifestyle. Just select your favorite items, hit checkout, and our automated builder compiles your cart details into a precise, ready-to-send WhatsApp order. Instant confirmation and custom requests direct to our kitchen.
            </p>

            <div className="flex flex-col gap-4 mb-8">
              <div className="flex items-center gap-3">
                <CheckCircle className="text-primary w-5 h-5 flex-shrink-0" />
                <span className="text-sm font-medium text-on-surface/80">No registration or card details required</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="text-primary w-5 h-5 flex-shrink-0" />
                <span className="text-sm font-medium text-on-surface/80">Direct interaction for dietary requests or allergies</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="text-primary w-5 h-5 flex-shrink-0" />
                <span className="text-sm font-medium text-on-surface/80">Real-time status updates from our delivery executives</span>
              </div>
            </div>

            <Link
              href="/menu"
              className="inline-flex items-center gap-2 bg-primary hover:bg-primary/95 text-white font-bold px-8 py-3.5 rounded-full transition-all shadow-lg active:scale-95"
            >
              <span>Browse Menu & Order</span>
              <ShoppingBag className="w-4.5 h-4.5" />
            </Link>
          </div>

          <div className="w-full lg:w-1/2 relative flex justify-center">
            {/* Ambient background glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-primary/10 rounded-full blur-[100px] -z-10"></div>
            
            <div className="relative w-full max-w-[300px] aspect-[9/18] rounded-[2.5rem] border-[6px] border-surface-variant overflow-hidden shadow-2xl shadow-primary/20">
              <Image
                src="https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&q=80&w=600"
                alt="Smartphone Ordering Preview"
                fill
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
