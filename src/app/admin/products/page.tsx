"use client";

import React, { useState, useEffect } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  Upload,
  X,
  Layers,
  Check,
  AlertCircle,
  Image as ImageIcon,
  Flame,
  Star,
} from "lucide-react";
import { useSettings } from "@/context/SettingsContext";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface ProductImage {
  id?: string;
  url: string;
  sortOrder: number;
}

interface ProductVariant {
  id?: string;
  label: string;
  price: string | number;
  sortOrder: number;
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
  isFeatured: boolean;
  isCombo: boolean;
  isActive: boolean;
  category: { name: string };
  images: ProductImage[];
  variants: ProductVariant[];
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const { settings } = useSettings();

  // Edit / Add Form State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form Fields
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [comparePrice, setComparePrice] = useState("");
  const [rating, setRating] = useState(5.0);
  const [badge, setBadge] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isCombo, setIsCombo] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [images, setImages] = useState<string[]>([]); // array of image URLs
  
  // Size / Variant Options State
  const [hasVariants, setHasVariants] = useState(false);
  const [variants, setVariants] = useState<ProductVariant[]>([]);

  // Category listing filter
  const [activeCategoryFilter, setActiveCategoryFilter] = useState("ALL");

  // Statuses
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function fetchProductsAndCategories() {
    try {
      const [prodRes, catRes] = await Promise.all([
        fetch("/api/products?admin=true"),
        fetch("/api/categories"),
      ]);

      const prodData = await prodRes.json();
      const catData = await catRes.json();

      if (prodData.success && prodData.products) {
        setProducts(prodData.products);
      }
      if (catData.success && catData.categories) {
        setCategories(catData.categories);
      }
    } catch (err) {
      console.error("Failed to load products/categories:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProductsAndCategories();
  }, []);

  // Auto-update price field when variants change
  useEffect(() => {
    if (hasVariants && variants.length > 0) {
      const prices = variants
        .map((v) => parseFloat(v.price as string))
        .filter((p) => !isNaN(p));
      if (prices.length > 0) {
        setPrice(Math.min(...prices).toString());
      }
    }
  }, [hasVariants, variants]);

  const handleNameChange = (val: string) => {
    setName(val);
    if (!editingProduct) {
      setSlug(
        val
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, "")
          .replace(/\s+/g, "-")
      );
    }
  };

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setName("");
    setSlug("");
    setDescription("");
    setPrice("");
    setComparePrice("");
    setRating(5.0);
    setBadge("");
    setCategoryId(categories[0]?.id || "");
    setIsFeatured(false);
    setIsCombo(false);
    setIsActive(true);
    setImages([]);
    setError("");
    setHasVariants(false);
    setVariants([]);
    setModalOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setName(product.name);
    setSlug(product.slug);
    setDescription(product.description);
    setPrice(product.price.toString());
    setComparePrice(product.comparePrice?.toString() || "");
    setRating(product.rating);
    setBadge(product.badge || "");
    setCategoryId(product.categoryId);
    setIsFeatured(product.isFeatured);
    setIsCombo(product.isCombo);
    setIsActive(product.isActive);
    setImages(product.images.map((img) => img.url));
    setError("");
    const isVar = product.variants && product.variants.length > 0;
    setHasVariants(isVar);
    setVariants(
      isVar
        ? product.variants.map((v) => ({
            id: v.id,
            label: v.label,
            price: v.price.toString(),
            sortOrder: v.sortOrder,
          }))
        : []
    );
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (data.success && data.url) {
        setImages([...images, data.url]);
      } else {
        setError(data.error || "Upload failed");
      }
    } catch (err) {
      console.error("Image upload failed:", err);
      setError("Image upload process failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = (index: number) => {
    setImages(images.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !slug || !description || !price || !categoryId) {
      setError("Please fill all required fields (Name, Slug, Description, Price, Category).");
      return;
    }

    if (images.length === 0) {
      setError("At least one product image is required.");
      return;
    }

    if (hasVariants) {
      if (variants.length === 0) {
        setError("At least one variant option is required when variants are enabled.");
        return;
      }
      for (const v of variants) {
        if (!v.label.trim()) {
          setError("All variants must have a label.");
          return;
        }
        if (isNaN(parseFloat(v.price as string)) || parseFloat(v.price as string) <= 0) {
          setError("All variants must have a valid price greater than 0.");
          return;
        }
      }
    }

    let finalPrice = parseFloat(price);
    if (hasVariants) {
      const prices = variants.map(v => parseFloat(v.price as string));
      finalPrice = Math.min(...prices);
    }

    const payload = {
      name,
      slug,
      description,
      price: finalPrice,
      comparePrice: comparePrice ? parseFloat(comparePrice) : null,
      rating,
      kcal: null,
      badge: badge || null,
      categoryId,
      isFeatured,
      isCombo,
      isActive,
      images, // array of strings
      variants: hasVariants ? variants.map((v, idx) => ({
        label: v.label,
        price: parseFloat(v.price as string),
        sortOrder: idx,
      })) : [],
    };

    setError("");

    try {
      const url = editingProduct
        ? `/api/products/${editingProduct.id}`
        : "/api/products";
      const method = editingProduct ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        setModalOpen(false);
        fetchProductsAndCategories();
      } else {
        setError(data.error || "Failed to save product.");
      }
    } catch (err) {
      console.error("Submit product failed:", err);
      setError("Server connection failed.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product record permanently?")) return;

    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        fetchProductsAndCategories();
      } else {
        alert("Failed to delete product: " + data.error);
      }
    } catch (err) {
      console.error("Delete product failed:", err);
    }
  };

  // Filter products by category tab select
  const filteredProducts = products.filter((p) => {
    return activeCategoryFilter === "ALL" || p.categoryId === activeCategoryFilter;
  });

  return (
    <div className="flex flex-col gap-8 text-on-surface">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <span className="text-xs font-mono font-bold tracking-widest text-primary uppercase mb-1 block">
            CATALOG CONTROL
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight">Manage Products</h1>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 text-xs font-bold bg-primary hover:bg-primary/95 text-white px-5 py-3 rounded-xl transition-all shadow-lg shadow-primary/20 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Category selector row */}
      <div className="flex gap-2 overflow-x-auto pb-2 border-b border-white/5">
        <button
          onClick={() => setActiveCategoryFilter("ALL")}
          className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
            activeCategoryFilter === "ALL"
              ? "bg-primary border-primary text-white"
              : "bg-surface/30 border-white/5 text-on-surface/60 hover:bg-surface/50"
          }`}
        >
          All Categories
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategoryFilter(cat.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
              activeCategoryFilter === cat.id
                ? "bg-primary border-primary text-white"
                : "bg-surface/30 border-white/5 text-on-surface/60 hover:bg-surface/50"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-20 text-on-surface/40">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <span className="text-xs font-mono uppercase tracking-wider">Retrieving catalog...</span>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-20 bg-surface/10 border border-white/5 rounded-3xl text-on-surface/40">
          No products found. Add items to populate the grid!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((p) => (
            <div
              key={p.id}
              className={`bg-surface/30 border rounded-3xl overflow-hidden shadow-lg relative flex flex-col justify-between transition-all ${
                p.isActive ? "border-white/5" : "border-red-500/10 opacity-70"
              }`}
            >
              {/* Product Banner */}
              <div className="h-48 w-full relative bg-surface border-b border-white/5">
                <img
                  src={p.images[0]?.url || "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=600"}
                  alt={p.name}
                  className="w-full h-full object-cover"
                />
                {/* Badges */}
                <div className="absolute top-4 left-4 flex flex-wrap gap-1.5">
                  {p.badge && (
                    <span className="bg-primary text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-md">
                      {p.badge}
                    </span>
                  )}
                  {p.isFeatured && (
                    <span className="bg-amber-500 text-black text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-md">
                      Featured
                    </span>
                  )}
                  {p.isCombo && (
                    <span className="bg-blue-500 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-md">
                      Combo
                    </span>
                  )}
                </div>

                {!p.isActive && (
                  <span className="absolute bottom-4 right-4 bg-red-500/90 text-white text-[10px] font-bold px-2.5 py-1 rounded-md">
                    INACTIVE
                  </span>
                )}
              </div>

              {/* Body */}
              <div className="p-6 flex-grow flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-mono text-primary font-bold tracking-wider uppercase mb-1 block">
                    {p.category.name}
                  </span>
                  <h3 className="font-bold text-lg text-on-surface leading-tight truncate">
                    {p.name}
                  </h3>
                  <p className="text-xs text-on-surface/50 mt-1 truncate font-mono">/{p.slug}</p>
                  
                  <p className="text-xs text-on-surface/60 line-clamp-2 mt-3 mb-4 leading-relaxed font-light">
                    {p.description}
                  </p>

                  <div className="flex items-center gap-4 text-xs text-on-surface/50 mb-4">
                    <span className="flex items-center gap-1 text-amber-500">
                      <Star className="w-3.5 h-3.5 fill-current" /> {p.rating} ({p.reviewsCount})
                    </span>
                  </div>
                </div>

                {/* Footer and actions */}
                <div className="border-t border-white/5 pt-4 mt-auto">
                  <div className="flex justify-between items-baseline mb-4">
                    <span className="text-xs text-on-surface/40 font-bold">Catalog Price</span>
                    <span className="text-lg font-black text-primary">
                      {p.variants && p.variants.length > 0 ? "From " : ""}
                      {settings.currency}{Number(p.price).toFixed(2)}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleOpenEdit(p)}
                      className="flex-grow flex items-center justify-center gap-1 text-xs bg-white/5 border border-white/10 hover:bg-white/10 py-2.5 rounded-xl font-bold transition-all"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="flex-grow flex items-center justify-center gap-1 text-xs bg-red-500/5 border border-red-500/10 hover:bg-red-500/10 text-red-400 py-2.5 rounded-xl font-bold transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Product edit/add modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setModalOpen(false)}
            className="absolute inset-0 bg-black/85 backdrop-blur-sm"
          />

          <div className="relative w-full max-w-[650px] bg-surface-container-high border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl z-10 max-h-[90vh] overflow-y-auto">
            {/* Close */}
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-6 right-6 bg-white/5 border border-white/10 p-2 rounded-full hover:bg-white/10"
            >
              <X className="w-4.5 h-4.5" />
            </button>

            <h3 className="text-xl font-bold mb-6 pb-4 border-b border-white/5 flex items-center gap-2">
              <Layers className="w-5 h-5 text-primary" />
              <span>{editingProduct ? "Modify Product" : "Create Product"}</span>
            </h3>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-xl mb-6 font-medium flex items-center gap-2">
                <AlertCircle className="w-4.5 h-4.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-5 text-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Product Name */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">Product Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Wagyu Truffle Burger"
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-on-surface"
                  />
                </div>

                {/* Slug */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">Product Slug</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. wagyu-truffle-burger"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-on-surface font-mono"
                  />
                </div>

                {/* Price */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">
                    {hasVariants ? "Base Price (Min of Variants)" : "Price (INR)"}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    disabled={hasVariants}
                    placeholder={hasVariants ? "Calculated from variants" : "e.g. 549.00"}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className={`border rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-on-surface font-mono ${
                      hasVariants
                        ? "bg-white/2 border-white/5 text-on-surface/40 cursor-not-allowed font-semibold"
                        : "bg-white/5 border-white/10"
                    }`}
                  />
                </div>

                {/* Compare Price */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">Compare Price (Optional Discount)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g. 649.00"
                    value={comparePrice}
                    onChange={(e) => setComparePrice(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-on-surface font-mono"
                  />
                </div>

                {/* Category Dropdown */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">Food Category</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-on-surface appearance-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id} className="bg-surface">
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Badge */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">Product Badge</label>
                  <input
                    type="text"
                    placeholder="e.g. Best Seller, Spicy, Vegan"
                    value={badge}
                    onChange={(e) => setBadge(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-on-surface"
                  />
                </div>

                {/* Rating */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">Rating (0.0 to 5.0)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="5"
                    placeholder="5.0"
                    value={rating}
                    onChange={(e) => setRating(parseFloat(e.target.value) || 5.0)}
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-on-surface"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">Product Description</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Describe the dish ingredients, preparation, style, presentation..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-on-surface resize-none"
                />
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap gap-6 bg-white/2 border border-white/5 p-4 rounded-xl">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="rounded border-white/10 bg-white/5 text-primary focus:ring-primary w-4 h-4"
                  />
                  <span className="font-bold text-xs">Featured Item</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isCombo}
                    onChange={(e) => setIsCombo(e.target.checked)}
                    className="rounded border-white/10 bg-white/5 text-primary focus:ring-primary w-4 h-4"
                  />
                  <span className="font-bold text-xs">Combo Special</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="rounded border-white/10 bg-white/5 text-primary focus:ring-primary w-4 h-4"
                  />
                  <span className="font-bold text-xs">Active in Catalog</span>
                </label>
              </div>

              {/* Variant toggle and dynamic rows */}
              <div className="flex flex-col gap-3 bg-white/2 border border-white/5 p-4 rounded-xl">
                <label className="flex items-center gap-2 cursor-pointer mb-2">
                  <input
                    type="checkbox"
                    checked={hasVariants}
                    onChange={(e) => setHasVariants(e.target.checked)}
                    className="rounded border-white/10 bg-white/5 text-primary focus:ring-primary w-4 h-4"
                  />
                  <span className="font-bold text-xs">This product has size/price variants (e.g. Small, Medium, Large)</span>
                </label>

                {hasVariants && (
                  <div className="flex flex-col gap-3 pt-2 border-t border-white/5">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">Variant Options</span>
                    
                    {variants.map((v, index) => (
                      <div key={index} className="flex gap-3 items-center">
                        <input
                          type="text"
                          required
                          placeholder="Label (e.g. Small, Half)"
                          value={v.label}
                          onChange={(e) => {
                            const newVariants = [...variants];
                            newVariants[index].label = e.target.value;
                            setVariants(newVariants);
                          }}
                          className="flex-grow bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-on-surface"
                        />
                        <div className="relative flex items-center">
                          <span className="absolute left-3 text-xs text-on-surface/40 font-mono">{settings.currency}</span>
                          <input
                            type="number"
                            step="0.01"
                            required
                            placeholder="Price"
                            value={v.price}
                            onChange={(e) => {
                              const newVariants = [...variants];
                              newVariants[index].price = e.target.value;
                              setVariants(newVariants);
                            }}
                            className="w-28 bg-white/5 border border-white/10 rounded-xl pl-7 pr-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-on-surface font-mono"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setVariants(variants.filter((_, idx) => idx !== index));
                          }}
                          className="bg-red-500/5 hover:bg-red-500/15 text-red-400 p-2 rounded-xl border border-red-500/10 transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => {
                        setVariants([...variants, { label: "", price: "", sortOrder: variants.length }]);
                      }}
                      className="self-start flex items-center gap-1 text-[11px] font-bold bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-lg transition-all"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Variant</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Images list and upload */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">Product Images (First is main banner)</label>
                <div className="flex gap-2 mb-3">
                  <input
                    type="text"
                    id="product-custom-url"
                    placeholder="https://example.com/item.jpg"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        const val = (e.target as HTMLInputElement).value;
                        if (val) {
                          setImages([...images, val]);
                          (e.target as HTMLInputElement).value = "";
                        }
                      }
                    }}
                    className="flex-grow bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-xs"
                  />
                  <div className="relative">
                    <input
                      type="file"
                      id="prod-upload-btn"
                      onChange={handleImageUpload}
                      accept="image/*"
                      className="hidden"
                      disabled={uploading}
                    />
                    <label
                      htmlFor="prod-upload-btn"
                      className="flex items-center gap-1 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl font-bold cursor-pointer hover:bg-white/10 text-xs h-full"
                    >
                      {uploading ? (
                        <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <>
                          <Upload className="w-4.5 h-4.5 text-primary" />
                          <span>Upload File</span>
                        </>
                      )}
                    </label>
                  </div>
                </div>

                {/* Uploaded image previews */}
                {images.length > 0 && (
                  <div className="grid grid-cols-4 gap-3 border border-white/5 p-4 rounded-xl bg-black/10">
                    {images.map((img, index) => (
                      <div key={index} className="aspect-square relative rounded-lg overflow-hidden border border-white/10 group">
                        <img src={img} alt="" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(index)}
                          className="absolute top-1 right-1 bg-black/70 hover:bg-red-500 text-white rounded-full p-1 border border-white/10"
                        >
                          <X className="w-3 h-3" />
                        </button>
                        {index === 0 && (
                          <span className="absolute bottom-1 left-1 bg-primary text-white text-[8px] font-bold px-1 rounded-sm">
                            Main
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="w-full bg-primary hover:bg-primary/95 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg active:scale-95 text-sm mt-4 flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Save Product</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
