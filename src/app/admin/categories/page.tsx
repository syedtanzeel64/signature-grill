"use client";

import React, { useState, useEffect } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  Upload,
  X,
  Grid,
  Check,
  AlertCircle,
} from "lucide-react";

interface Category {
  id: string;
  name: string;
  slug: string;
  image: string;
  sortOrder: number;
  _count?: { products: number };
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit / Add Form State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  // Form Fields
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [image, setImage] = useState("");
  const [sortOrder, setSortOrder] = useState(0);

  // Image upload
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function fetchCategories() {
    try {
      const res = await fetch("/api/categories");
      const data = await res.json();
      if (data.success && data.categories) {
        setCategories(data.categories);
      }
    } catch (err) {
      console.error("Failed to load categories:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCategories();
  }, []);

  // Sync slug on name change (only for additions or if not manually set)
  const handleNameChange = (val: string) => {
    setName(val);
    if (!editingCategory) {
      setSlug(
        val
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, "")
          .replace(/\s+/g, "-")
      );
    }
  };

  const handleOpenAdd = () => {
    setEditingCategory(null);
    setName("");
    setSlug("");
    setImage("");
    setSortOrder(categories.length + 1);
    setError("");
    setModalOpen(true);
  };

  const handleOpenEdit = (category: Category) => {
    setEditingCategory(category);
    setName(category.name);
    setSlug(category.slug);
    setImage(category.image);
    setSortOrder(category.sortOrder);
    setError("");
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
        setImage(data.url);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !slug || !image) {
      setError("Name, Slug, and Image are required fields.");
      return;
    }

    const payload = { name, slug, image, sortOrder };
    setError("");

    try {
      const url = editingCategory
        ? `/api/categories/${editingCategory.id}`
        : "/api/categories";
      const method = editingCategory ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        setModalOpen(false);
        fetchCategories();
      } else {
        setError(data.error || "Failed to process category.");
      }
    } catch (err) {
      console.error("Submit category failed:", err);
      setError("Server connection failed.");
    }
  };

  const handleDelete = async (id: string, count: number) => {
    if (count > 0) {
      if (!confirm(`Warning: This category contains ${count} products. Deleting this category will CASCADE delete all products inside it. Do you want to proceed?`)) {
        return;
      }
    } else {
      if (!confirm("Are you sure you want to delete this category permanently?")) {
        return;
      }
    }

    try {
      const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        fetchCategories();
      } else {
        alert("Failed to delete category: " + data.error);
      }
    } catch (err) {
      console.error("Delete category failed:", err);
    }
  };

  return (
    <div className="flex flex-col gap-8 text-on-surface">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <span className="text-xs font-mono font-bold tracking-widest text-primary uppercase mb-1 block">
            TAXONOMY CONTROL
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight">Manage Categories</h1>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 text-xs font-bold bg-primary hover:bg-primary/95 text-white px-5 py-3 rounded-xl transition-all shadow-lg shadow-primary/20 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      </div>

      {loading ? (
        <div className="text-center py-20 text-on-surface/40">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <span className="text-xs font-mono uppercase tracking-wider">Retrieving categories...</span>
        </div>
      ) : categories.length === 0 ? (
        <div className="text-center py-20 bg-surface/10 border border-white/5 rounded-3xl text-on-surface/40">
          No categories found. Click "Add Category" to seed items!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category) => (
            <div
              key={category.id}
              className="bg-surface/30 backdrop-blur-xl border border-white/5 rounded-2xl overflow-hidden shadow-lg relative group flex flex-col justify-between"
            >
              {/* Image Preview Banner */}
              <div className="h-44 w-full relative bg-surface border-b border-white/5">
                <img
                  src={category.image}
                  alt={category.name}
                  className="w-full h-full object-cover brightness-[0.7]"
                />
                <span className="absolute top-4 right-4 bg-black/60 border border-white/10 text-white/50 text-[10px] font-mono px-2.5 py-1 rounded-lg">
                  Sort Order: {category.sortOrder}
                </span>
              </div>

              {/* Details */}
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg text-on-surface leading-tight">
                      {category.name}
                    </h3>
                    <p className="text-xs text-on-surface/40 font-mono mt-1">/{category.slug}</p>
                  </div>
                  <span className="text-xs font-mono text-primary font-bold px-2 py-1 bg-primary/10 border border-primary/20 rounded-md">
                    {category._count?.products || 0} Products
                  </span>
                </div>

                {/* Operations */}
                <div className="flex gap-2.5 mt-6 border-t border-white/5 pt-4">
                  <button
                    onClick={() => handleOpenEdit(category)}
                    className="flex-grow flex items-center justify-center gap-1 text-xs bg-white/5 border border-white/10 hover:bg-white/10 py-2.5 rounded-xl font-bold transition-all"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => handleDelete(category.id, category._count?.products || 0)}
                    className="flex-grow flex items-center justify-center gap-1 text-xs bg-red-500/5 border border-red-500/10 hover:bg-red-500/10 text-red-400 py-2.5 rounded-xl font-bold transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Category Dialog Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setModalOpen(false)}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />

          <div className="relative w-full max-w-[500px] bg-surface-container-high border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl z-10">
            {/* Close */}
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-6 right-6 bg-white/5 border border-white/10 p-2 rounded-full hover:bg-white/10"
            >
              <X className="w-4.5 h-4.5" />
            </button>

            <h3 className="text-xl font-bold mb-6 pb-4 border-b border-white/5 flex items-center gap-2">
              <Grid className="w-5 h-5 text-primary" />
              <span>{editingCategory ? "Modify Category" : "Create Category"}</span>
            </h3>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-xl mb-6 font-medium flex items-center gap-2">
                <AlertCircle className="w-4.5 h-4.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              {/* Category Name */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">Category Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Artisanal Pizzas"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-on-surface text-sm"
                />
              </div>

              {/* Category Slug */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">Category Slug (URL Path)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. artisanal-pizzas"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-on-surface text-sm font-mono"
                />
              </div>

              {/* Sort Order */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">Sort Order (Hierarchy Index)</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 1"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(parseInt(e.target.value) || 0)}
                  className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-on-surface text-sm"
                />
              </div>

              {/* Image upload and url */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">Category Image URL or File Upload</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="https://example.com/image.jpg"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    className="flex-grow bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-on-surface text-xs"
                  />
                  <div className="relative flex-shrink-0">
                    <input
                      type="file"
                      id="cat-image-file"
                      onChange={handleImageUpload}
                      accept="image/*"
                      className="hidden"
                      disabled={uploading}
                    />
                    <label
                      htmlFor="cat-image-file"
                      className="flex items-center gap-1.5 bg-white/5 border border-white/10 hover:bg-white/10 text-on-surface px-4 py-3 rounded-xl font-bold cursor-pointer transition-all text-xs h-full"
                    >
                      {uploading ? (
                        <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 text-primary" />
                          <span>Upload</span>
                        </>
                      )}
                    </label>
                  </div>
                </div>

                {image && (
                  <div className="mt-3 aspect-[16/9] w-full rounded-xl overflow-hidden relative border border-white/5 bg-surface">
                    <img src={image} alt="Preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setImage("")}
                      className="absolute top-2 right-2 bg-black/60 p-1.5 rounded-full hover:bg-black/80 text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="w-full bg-primary hover:bg-primary/95 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg active:scale-95 text-sm mt-4 flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Save Category</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
