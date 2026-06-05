"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Star,
  Plus,
  Minus,
  ShoppingBag,
  Flame,
  Clock,
  ChevronRight,
  ShieldCheck,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useSettings } from "@/context/SettingsContext";
import ProductCard from "@/components/ProductCard";

interface ProductVariant {
  id: string;
  label: string;
  price: number;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  comparePrice: number | null;
  rating: number;
  reviewsCount: number;
  kcal: number | null;
  badge: string | null;
  categoryId: string;
  images: { url: string }[];
  category: { name: string; slug: string };
  variants: ProductVariant[];
}

interface ProductDetailClientProps {
  product: Product;
  relatedProducts: Product[];
}

export default function ProductDetailClient({
  product,
  relatedProducts,
}: ProductDetailClientProps) {
  const { addToCart, cart, updateQuantity } = useCart();
  const { settings } = useSettings();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [qty, setQty] = useState(1);

  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    product.variants && product.variants.length > 0 ? product.variants[0].id : null
  );

  const currentVariant = product.variants?.find((v) => v.id === selectedVariantId);
  const displayedPrice = currentVariant ? currentVariant.price : product.price;

  const cartItemId = currentVariant ? `${product.id}-${currentVariant.id}` : product.id;
  const itemInCart = cart.find((item) => item.id === cartItemId);

  return (
    <div className="min-h-screen bg-background pt-28 pb-20 px-4 md:px-16 max-w-[1280px] mx-auto text-on-surface">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-on-surface/50 mb-10 font-medium">
        <Link href="/" className="hover:text-primary transition-colors">Home</Link>
        <ChevronRight className="w-3 h-3" />
        <Link href="/menu" className="hover:text-primary transition-colors">Menu</Link>
        <ChevronRight className="w-3 h-3" />
        <Link href={`/menu?category=${product.category.slug}`} className="hover:text-primary transition-colors">
          {product.category.name}
        </Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-on-surface">{product.name}</span>
      </div>

      {/* Main Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 mb-24">
        {/* Left Side: Images */}
        <div className="flex flex-col gap-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="aspect-[4/3] relative rounded-3xl overflow-hidden bg-surface/30 border border-white/10 shadow-2xl"
          >
            <Image
              src={product.images[activeImageIndex]?.url || "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=600"}
              alt={product.name}
              fill
              className="object-cover"
              priority
            />
            {product.badge && (
              <span className="absolute top-6 left-6 bg-primary text-white px-4 py-1.5 rounded-full text-xs font-extrabold shadow-lg">
                {product.badge}
              </span>
            )}
          </motion.div>

          {/* Thumbnail Strip */}
          {product.images.length > 1 && (
            <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
              {product.images.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setActiveImageIndex(index)}
                  className={`w-24 aspect-[4/3] rounded-xl overflow-hidden relative border transition-all ${
                    activeImageIndex === index
                      ? "border-primary scale-102 shadow-lg"
                      : "border-white/10 opacity-70 hover:opacity-100"
                  }`}
                >
                  <Image src={img.url} alt="" fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Info & Actions */}
        <div className="flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold tracking-widest text-primary uppercase font-bold mb-3">
              <Sparkles className="w-3.5 h-3.5" /> {product.category.name}
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold mb-4 tracking-tight leading-tight">
              {product.name}
            </h1>

            {/* Ratings & Reviews */}
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center text-amber-500 gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4.5 h-4.5 ${
                      i < Math.floor(product.rating) ? "fill-current" : "opacity-30"
                    }`}
                  />
                ))}
                <span className="text-on-surface font-bold text-sm ml-1.5">
                  {product.rating.toFixed(1)}
                </span>
              </div>
              <span className="text-sm text-on-surface/40">
                ({product.reviewsCount} verified connoisseur reviews)
              </span>
            </div>

            {/* Pricing */}
            <div className="flex items-baseline gap-4 mb-8">
              <span className="text-4xl font-extrabold text-primary">
                {settings.currency}{Number(displayedPrice).toFixed(2)}
              </span>
              {!selectedVariantId && product.comparePrice && (
                <span className="text-xl line-through text-on-surface/40">
                  {settings.currency}{Number(product.comparePrice).toFixed(2)}
                </span>
              )}
            </div>

            {/* Description */}
            <p className="text-base text-on-surface/75 leading-relaxed font-light mb-8">
              {product.description}
            </p>

            {/* Variant Selector */}
            {product.variants && product.variants.length > 0 && (
              <div className="mb-8">
                <span className="text-xs uppercase font-bold tracking-wider text-on-surface/50 mb-3 block">
                  Choose Variant / Size
                </span>
                <div className="flex flex-wrap gap-2.5">
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`px-5 py-2.5 rounded-xl text-sm font-bold border transition-all ${
                        selectedVariantId === v.id
                          ? "bg-primary border-primary text-white shadow-lg shadow-primary/20"
                          : "bg-surface/30 border-white/10 text-on-surface/75 hover:bg-surface/60"
                      }`}
                    >
                      {v.label} ({settings.currency}{Number(v.price).toFixed(2)})
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Nutrients & Specifications */}
            <div className="grid grid-cols-2 gap-4 mb-10">
              <div className="bg-surface/30 border border-white/5 p-4 rounded-2xl flex flex-col gap-1">
                <span className="text-on-surface/40 text-[10px] uppercase font-bold tracking-wider">Preparation</span>
                <div className="flex items-center gap-1.5 text-primary">
                  <Clock className="w-4 h-4" />
                  <span className="font-bold text-sm">15-20 mins</span>
                </div>
              </div>
              <div className="bg-surface/30 border border-white/5 p-4 rounded-2xl flex flex-col gap-1">
                <span className="text-on-surface/40 text-[10px] uppercase font-bold tracking-wider">Kitchen Status</span>
                <div className="flex items-center gap-1.5 text-green-400">
                  <ShieldCheck className="w-4 h-4" />
                  <span className="font-bold text-sm">Ready to Cook</span>
                </div>
              </div>
            </div>
          </div>

          {/* Cart Interaction */}
          <div className="border-t border-white/5 pt-8">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              {itemInCart ? (
                <div className="flex items-center justify-between bg-white/5 border border-white/10 rounded-2xl w-full sm:max-w-[200px] p-3">
                  <button
                    onClick={() => updateQuantity(cartItemId, itemInCart.quantity - 1)}
                    className="p-2 rounded-xl hover:bg-white/5 text-on-surface transition-colors"
                  >
                    <Minus className="w-4.5 h-4.5" />
                  </button>
                  <span className="font-extrabold text-base">{itemInCart.quantity} in Cart</span>
                  <button
                    onClick={() => updateQuantity(cartItemId, itemInCart.quantity + 1)}
                    className="p-2 rounded-xl hover:bg-white/5 text-on-surface transition-colors"
                  >
                    <Plus className="w-4.5 h-4.5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-2xl px-5 py-3">
                  <button
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    className="text-on-surface/60 hover:text-on-surface transition-colors"
                  >
                    <Minus className="w-4.5 h-4.5" />
                  </button>
                  <span className="font-extrabold text-base w-6 text-center">{qty}</span>
                  <button
                    onClick={() => setQty(qty + 1)}
                    className="text-on-surface/60 hover:text-on-surface transition-colors"
                  >
                    <Plus className="w-4.5 h-4.5" />
                  </button>
                </div>
              )}

              {!itemInCart && (
                <button
                  onClick={() => {
                    const name = currentVariant
                      ? `${product.name} — ${currentVariant.label}`
                      : product.name;
                    for (let i = 0; i < qty; i++) {
                      addToCart({
                        id: cartItemId,
                        productId: product.id,
                        variantId: currentVariant?.id,
                        variantLabel: currentVariant?.label,
                        name,
                        price: displayedPrice,
                        image: product.images[0]?.url || "",
                        kcal: product.kcal || undefined,
                      });
                    }
                  }}
                  className="w-full bg-primary hover:bg-primary/95 text-white font-bold py-4 rounded-2xl transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-5 h-5" />
                  <span>Add to Order ({settings.currency}{(Number(displayedPrice) * qty).toFixed(2)})</span>
                </button>
              )}
            </div>

            <div className="flex gap-6 mt-8 text-xs text-on-surface/50 font-medium">
              <span className="flex items-center gap-1.5"><RotateCcw className="w-4 h-4 text-primary" /> Served hot & fresh</span>
              <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-primary" /> Contactless packaging</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recommended Products */}
      {relatedProducts.length > 0 && (
        <div className="border-t border-white/5 pt-20">
          <div className="mb-10">
            <span className="text-xs font-semibold tracking-widest text-primary uppercase mb-2 block">
              MORE TASTES
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight">You Might Also Savor</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
