"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useSearchParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Star,
  Plus,
  Minus,
  ShoppingBag,
  X,
  Flame,
  Clock,
  Info,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useSettings } from "@/context/SettingsContext";
import ProductCard from "@/components/ProductCard";

interface Category {
  id: string;
  name: string;
  slug: string;
  image: string;
}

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

interface MenuClientProps {
  categories: Category[];
  products: Product[];
}

export default function MenuClient({ categories, products }: MenuClientProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { addToCart, cart, updateQuantity } = useCart();
  const { settings } = useSettings();

  // Selected Category
  const categoryParam = searchParams.get("category");
  const [activeCategory, setActiveCategory] = useState<string>("all");

  // Search Query
  const [searchQuery, setSearchQuery] = useState("");

  // Quick View Modal Product
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [quickViewQty, setQuickViewQty] = useState(1);
  
  // Selected Variant in Quick View
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);

  // Sync selected variant when quickViewProduct changes
  useEffect(() => {
    if (quickViewProduct) {
      if (quickViewProduct.variants && quickViewProduct.variants.length > 0) {
        setSelectedVariantId(quickViewProduct.variants[0].id);
      } else {
        setSelectedVariantId(null);
      }
    }
  }, [quickViewProduct]);

  // Sync category param from URL
  useEffect(() => {
    if (categoryParam) {
      setActiveCategory(categoryParam);
    } else {
      setActiveCategory("all");
    }
  }, [categoryParam]);

  const selectCategory = (slug: string) => {
    setActiveCategory(slug);
    if (slug === "all") {
      router.push("/menu");
    } else {
      router.push(`/menu?category=${slug}`);
    }
  };

  // Filter products based on search & category
  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      activeCategory === "all" || product.category.slug === activeCategory;
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Cart helper for quick view modal
  const itemInCart = quickViewProduct
    ? cart.find((item) => {
        if (selectedVariantId) {
          return item.id === `${quickViewProduct.id}-${selectedVariantId}`;
        }
        return item.id === quickViewProduct.id;
      })
    : null;

  const currentVariant = quickViewProduct?.variants?.find((v) => v.id === selectedVariantId);
  const displayedPrice = currentVariant ? currentVariant.price : (quickViewProduct?.price || 0);

  return (
    <div className="min-h-screen bg-background pt-28 pb-20 px-4 md:px-16 max-w-[1280px] mx-auto text-on-surface">
      {/* 1. Header & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <span className="text-xs font-semibold tracking-widest text-primary uppercase mb-2 block">
            CRAVINGS SATISFIED
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">Our Gourmet Menu</h1>
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface/40 w-5 h-5" />
          <input
            type="text"
            placeholder="Search our gourmet collection..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface/40 border border-white/10 rounded-full py-3.5 pl-12 pr-6 text-on-surface placeholder:text-on-surface/40 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary backdrop-blur-xl transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface/40 hover:text-on-surface"
            >
              <X className="w-4.5 h-4.5" />
            </button>
          )}
        </div>
      </div>

      {/* 2. Category Navigation Tabs */}
      <div className="flex gap-3 overflow-x-auto pb-4 mb-10 scrollbar-none mask-image-horizontal">
        <button
          onClick={() => selectCategory("all")}
          className={`flex-shrink-0 px-6 py-3 rounded-full font-semibold border transition-all duration-300 ${
            activeCategory === "all"
              ? "bg-primary border-primary text-white shadow-lg shadow-primary/20"
              : "bg-surface/30 border-white/5 text-on-surface/75 hover:bg-surface/60 hover:text-on-surface"
          }`}
        >
          All Items
        </button>

        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => selectCategory(cat.slug)}
            className={`flex-shrink-0 px-6 py-3 rounded-full font-semibold border transition-all duration-300 ${
              activeCategory === cat.slug
                ? "bg-primary border-primary text-white shadow-lg shadow-primary/20"
                : "bg-surface/30 border-white/5 text-on-surface/75 hover:bg-surface/60 hover:text-on-surface"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* 3. Products Grid */}
      <AnimatePresence mode="wait">
        {filteredProducts.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="text-center py-20 bg-surface/20 rounded-3xl border border-white/5"
          >
            <Info className="w-12 h-12 text-primary/30 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-1">No items found</h3>
            <p className="text-sm text-on-surface/50">
              Try adjusting your filters or search keywords.
            </p>
          </motion.div>
        ) : (
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{
              visible: { transition: { staggerChildren: 0.05 } },
            }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredProducts.map((product) => (
              <motion.div
                key={product.id}
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
                }}
                onClick={() => {
                  setQuickViewProduct(product);
                  setQuickViewQty(1);
                }}
                className="cursor-pointer"
              >
                <div className="pointer-events-none">
                  {/* Reuse card and block its click so click opens Quick View modal */}
                  <ProductCard product={product} />
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. Quick View Modal */}
      <AnimatePresence>
        {quickViewProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setQuickViewProduct(null)}
              className="absolute inset-0 bg-black/85 backdrop-blur-md"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="relative w-full max-w-[850px] bg-surface/90 border border-white/10 rounded-3xl overflow-hidden shadow-2xl z-10 flex flex-col md:flex-row"
            >
              {/* Close Button */}
              <button
                onClick={() => setQuickViewProduct(null)}
                className="absolute top-4 right-4 z-20 bg-black/60 hover:bg-black/80 text-white p-2 rounded-full border border-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Product Image Section */}
              <div className="w-full md:w-1/2 aspect-[4/3] md:aspect-auto relative min-h-[300px]">
                <Image
                  src={quickViewProduct.images[0]?.url || "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=600"}
                  alt={quickViewProduct.name}
                  fill
                  className="object-cover"
                />
                {quickViewProduct.badge && (
                  <span className="absolute top-6 left-6 bg-primary text-white px-3 py-1 rounded-full text-xs font-extrabold shadow-lg">
                    {quickViewProduct.badge}
                  </span>
                )}
              </div>

              {/* Product Details Section */}
              <div className="w-full md:w-1/2 p-8 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-mono tracking-widest text-primary uppercase font-bold mb-2 block">
                    {quickViewProduct.category.name}
                  </span>
                  <h2 className="text-3xl font-extrabold mb-3 leading-tight">
                    {quickViewProduct.name}
                  </h2>

                  {/* Rating & Reviews */}
                  <div className="flex items-center gap-3 mb-5">
                    <div className="flex items-center text-amber-500 gap-0.5">
                      <Star className="w-4 h-4 fill-current" />
                      <span className="text-on-surface font-bold text-sm ml-1">
                        {quickViewProduct.rating.toFixed(1)}
                      </span>
                    </div>
                    <span className="text-xs text-on-surface/40">
                      ({quickViewProduct.reviewsCount} guest reviews)
                    </span>
                  </div>

                  {/* Pricing */}
                  <div className="flex items-baseline gap-3 mb-6">
                    <span className="text-3xl font-extrabold text-primary">
                      {settings.currency}{Number(displayedPrice).toFixed(2)}
                    </span>
                    {!selectedVariantId && quickViewProduct.comparePrice && (
                      <span className="text-lg line-through text-on-surface/40">
                        {settings.currency}{Number(quickViewProduct.comparePrice).toFixed(2)}
                      </span>
                    )}
                  </div>

                  {/* Description */}
                  <p className="text-sm text-on-surface/70 leading-relaxed font-light mb-6">
                    {quickViewProduct.description}
                  </p>

                  {/* Variant Selector */}
                  {quickViewProduct.variants && quickViewProduct.variants.length > 0 && (
                    <div className="mb-6">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50 mb-3 block">
                        Select Option
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {quickViewProduct.variants.map((v) => (
                          <button
                            key={v.id}
                            onClick={() => setSelectedVariantId(v.id)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                              selectedVariantId === v.id
                                ? "bg-primary border-primary text-white shadow-md shadow-primary/10"
                                : "bg-white/5 border-white/5 text-on-surface/70 hover:bg-white/10"
                            }`}
                          >
                            {v.label} ({settings.currency}{Number(v.price).toFixed(2)})
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Attributes */}
                  <div className="flex flex-wrap gap-4 mb-8">
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/5 text-xs text-on-surface/80">
                      <Clock className="w-3.5 h-3.5 text-primary" />
                      <span>15-20 Mins prep</span>
                    </div>
                  </div>
                </div>

                {/* Add to Cart Actions */}
                <div className="border-t border-white/5 pt-6 mt-auto">
                  <div className="flex items-center gap-4">
                    {itemInCart ? (
                      <div className="flex items-center justify-between bg-white/5 border border-white/10 rounded-xl w-full p-2">
                        <button
                          onClick={() => updateQuantity(itemInCart.id, itemInCart.quantity - 1)}
                          className="p-2 rounded-lg hover:bg-white/5 text-on-surface transition-colors"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="font-bold text-sm">{itemInCart.quantity} in Cart</span>
                        <button
                          onClick={() => updateQuantity(itemInCart.id, itemInCart.quantity + 1)}
                          className="p-2 rounded-lg hover:bg-white/5 text-on-surface transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <>
                        {/* Quantity Counter */}
                        <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5">
                          <button
                            onClick={() => setQuickViewQty(Math.max(1, quickViewQty - 1))}
                            className="text-on-surface/60 hover:text-on-surface transition-colors"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="font-extrabold text-sm w-4 text-center">
                            {quickViewQty}
                          </span>
                          <button
                            onClick={() => setQuickViewQty(quickViewQty + 1)}
                            className="text-on-surface/60 hover:text-on-surface transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Add Button */}
                        <button
                          onClick={() => {
                            const name = currentVariant
                              ? `${quickViewProduct.name} — ${currentVariant.label}`
                              : quickViewProduct.name;
                            const id = currentVariant
                              ? `${quickViewProduct.id}-${currentVariant.id}`
                              : quickViewProduct.id;

                            // Add item quantity times
                            for (let i = 0; i < quickViewQty; i++) {
                              addToCart({
                                id,
                                productId: quickViewProduct.id,
                                variantId: currentVariant?.id,
                                variantLabel: currentVariant?.label,
                                name,
                                price: displayedPrice,
                                image: quickViewProduct.images[0]?.url || "",
                                kcal: quickViewProduct.kcal || undefined,
                              });
                            }
                            setQuickViewProduct(null);
                          }}
                          className="flex-grow flex items-center justify-center gap-2 bg-primary hover:bg-primary/95 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg active:scale-95"
                        >
                          <ShoppingBag className="w-4.5 h-4.5" />
                          <span>Add to Order ({settings.currency}{(Number(displayedPrice) * quickViewQty).toFixed(2)})</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
