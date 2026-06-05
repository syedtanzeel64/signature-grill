"use client";

import { motion } from "framer-motion";
import { Star, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { useSettings } from "@/context/SettingsContext";
import { useRouter } from "next/navigation";

interface ProductVariant {
  id: string;
  label: string;
  price: number;
}

interface Product {
  id: string;
  name: string;
  price: number;
  comparePrice?: number | null;
  image?: string;
  images?: { url: string }[];
  description: string;
  rating: number;
  reviewsCount: number;
  badge?: string | null;
  kcal?: number | null;
  variants?: ProductVariant[];
}

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { id, name, price, comparePrice, description, rating, reviewsCount, badge, kcal, variants } = product;
  const image = product.image || (product.images && product.images[0]?.url) || "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=600";
  const { addItem } = useCart();
  const { settings } = useSettings();
  const router = useRouter();

  const hasVariants = variants && variants.length > 0;
  const lowestPrice = hasVariants ? Math.min(...variants.map(v => v.price)) : price;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
      className="glass-card rounded-2xl overflow-hidden flex flex-col group cursor-pointer"
    >
      <Link href={`/product/${id}`} className="block">
        <div className="h-64 overflow-hidden relative">
          <Image
            src={image}
            alt={name}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-110"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          {badge && (
            <div className="absolute top-4 right-4 bg-primary-container/90 backdrop-blur-md text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest shadow-lg">
              {badge}
            </div>
          )}
        </div>
      </Link>

      <div className="p-6 md:p-8 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2">
          <Link href={`/product/${id}`}>
            <h3 className="text-xl font-semibold text-on-surface hover:text-primary transition-colors">
              {name}
            </h3>
          </Link>
          <div className="flex items-baseline gap-2 shrink-0">
            <span className="text-primary font-bold text-xl">
              {hasVariants ? "From " : ""}
              {settings.currency}{Number(lowestPrice).toFixed(2)}
            </span>
            {!hasVariants && comparePrice && (
              <span className="text-on-surface/40 line-through text-sm">{settings.currency}{Number(comparePrice).toFixed(2)}</span>
            )}
          </div>
        </div>

        <p className="text-on-surface-variant text-sm mb-6 flex-grow line-clamp-2">{description}</p>

        <div className="flex items-center justify-between mt-auto">
          <div className="flex items-center gap-2">
            <div className="flex items-center text-secondary">
              <Star className="w-4 h-4 fill-current" />
              <span className="ml-1 text-on-surface font-bold text-sm">{rating.toFixed(1)}</span>
            </div>
            <span className="text-on-surface-variant text-xs">({reviewsCount > 1000 ? `${(reviewsCount / 1000).toFixed(1)}k` : reviewsCount})</span>
            {kcal && (
              <span className="label-caps text-on-surface-variant/60 ml-2">{kcal} KCAL</span>
            )}
          </div>
          <button
            onClick={(e) => {
              e.preventDefault();
              if (hasVariants) {
                router.push(`/product/${id}`);
              } else {
                addItem({ id, name, price, image });
              }
            }}
            className="w-12 h-12 rounded-full bg-surface-container-high border border-white/5 flex items-center justify-center hover:bg-primary-container hover:text-white transition-all duration-300 active:scale-90"
            aria-label={hasVariants ? `View ${name} options` : `Add ${name} to cart`}
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
