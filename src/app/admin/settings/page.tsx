"use client";

import React, { useState, useEffect } from "react";
import { Settings, Save, CheckCircle2, AlertCircle, Upload, X } from "lucide-react";

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  // Branding Fields
  const [logoUrl, setLogoUrl] = useState("");
  const [restaurantName, setRestaurantName] = useState("");
  const [tagline, setTagline] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [openingHours, setOpeningHours] = useState("");

  // Hero Section Fields
  const [heroTitle, setHeroTitle] = useState("");
  const [heroSubtitle, setHeroSubtitle] = useState("");

  // WhatsApp & Financials Fields
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [deliveryCharge, setDeliveryCharge] = useState("");
  const [taxRate, setTaxRate] = useState("");
  const [currency, setCurrency] = useState("");

  // SEO Fields
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");

  // Legal Pages
  const [privacyPolicy, setPrivacyPolicy] = useState("");
  const [termsOfService, setTermsOfService] = useState("");

  // Logo upload state
  const [uploadingLogo, setUploadingLogo] = useState(false);

  useEffect(() => {
    async function fetchSettings() {
      try {
        const res = await fetch("/api/settings");
        const data = await res.json();
        if (data.success && data.settings) {
          const s = data.settings;
          setLogoUrl(s.logoUrl || "");
          setRestaurantName(s.restaurantName);
          setTagline(s.tagline);
          setContactNumber(s.contactNumber);
          setEmail(s.email);
          setAddress(s.address);
          setOpeningHours(s.openingHours);
          setHeroTitle(s.heroTitle);
          setHeroSubtitle(s.heroSubtitle);
          setWhatsappNumber(s.whatsappNumber);
          setDeliveryCharge(s.deliveryCharge.toString());
          setTaxRate(s.taxRate.toString());
          setCurrency(s.currency);
          setSeoTitle(s.seoTitle);
          setSeoDescription(s.seoDescription);
          setPrivacyPolicy(s.privacyPolicy || "");
          setTermsOfService(s.termsOfService || "");
        }
      } catch (err) {
        console.error("Failed to load settings:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchSettings();
  }, []);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingLogo(true);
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
        setLogoUrl(data.url);
      } else {
        setError(data.error || "Logo upload failed");
      }
    } catch (err) {
      console.error("Logo upload failed:", err);
      setError("Logo upload process failed.");
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);
    setError("");

    const payload = {
      logoUrl: logoUrl || null,
      restaurantName,
      tagline,
      contactNumber,
      email,
      address,
      heroTitle,
      heroSubtitle,
      whatsappNumber,
      deliveryCharge: parseFloat(deliveryCharge),
      taxRate: parseFloat(taxRate),
      currency,
      openingHours,
      seoTitle,
      seoDescription,
      privacyPolicy,
      termsOfService,
    };

    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        setSuccess(true);
        // Clear success notification after 3 seconds
        setTimeout(() => setSuccess(false), 3000);
      } else {
        setError(data.error || "Failed to update configuration.");
      }
    } catch (err) {
      console.error("Update settings error:", err);
      setError("Server connection failure.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-on-surface/50">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
        <span className="text-xs uppercase font-bold tracking-widest font-mono">Loading configuration...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 text-on-surface">
      {/* Header */}
      <div>
        <span className="text-xs font-mono font-bold tracking-widest text-primary uppercase mb-1 block">
          SYSTEM PREFERENCES
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight">System Settings</h1>
      </div>

      {success && (
        <div className="bg-green-500/10 border border-green-500/20 text-green-400 text-xs px-5 py-4 rounded-2xl font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>System configuration updated and applied successfully!</span>
        </div>
      )}

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-5 py-4 rounded-2xl font-semibold flex items-center gap-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Settings Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-surface/30 backdrop-blur-xl border border-white/5 p-6 md:p-10 rounded-3xl shadow-xl flex flex-col gap-8 text-sm"
      >
        {/* Section 1: Brand Parameters */}
        <div>
          <h3 className="text-lg font-bold border-b border-white/5 pb-3 mb-5 text-primary flex items-center gap-2">
            <Settings className="w-4.5 h-4.5" /> Brand Identity
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">Restaurant Name</label>
              <input
                type="text"
                required
                value={restaurantName}
                onChange={(e) => setRestaurantName(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary text-on-surface"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">Brand Tagline</label>
              <input
                type="text"
                required
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary text-on-surface"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">Contact Email (comma-separated for multiple)</label>
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary text-on-surface"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">Contact Phone Number (comma-separated for multiple)</label>
              <input
                type="text"
                required
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary text-on-surface"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">Opening Hours</label>
              <input
                type="text"
                required
                value={openingHours}
                onChange={(e) => setOpeningHours(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary text-on-surface"
              />
            </div>
            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">Restaurant Logo (Image File Only)</label>
              <div className="flex flex-wrap items-center gap-4 bg-white/2 border border-white/5 p-4 rounded-xl">
                <div className="relative">
                  <input
                    type="file"
                    id="logo-upload-btn"
                    onChange={handleLogoUpload}
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingLogo}
                  />
                  <label
                    htmlFor="logo-upload-btn"
                    className="flex items-center gap-2 bg-white/5 border border-white/10 hover:bg-white/10 text-on-surface px-4 py-2.5 rounded-xl font-bold cursor-pointer transition-all text-xs h-full"
                  >
                    {uploadingLogo ? (
                      <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 text-primary" />
                        <span>Upload Logo</span>
                      </>
                    )}
                  </label>
                </div>
                {logoUrl ? (
                  <div className="flex items-center gap-3 bg-black/40 px-3 py-2 rounded-xl border border-white/5">
                    <img src={logoUrl} alt="Logo" className="h-10 w-auto object-contain max-w-[150px]" />
                    <button
                      type="button"
                      onClick={() => setLogoUrl("")}
                      className="p-1.5 bg-red-500/10 hover:bg-red-500/25 text-red-400 rounded-full transition-all"
                      title="Clear Logo"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <span className="text-xs text-on-surface/40">No custom logo. Default text title will be displayed.</span>
                )}
              </div>
            </div>
            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">Physical Address</label>
              <textarea
                required
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary text-on-surface resize-none"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Home Page Hero Cover */}
        <div>
          <h3 className="text-lg font-bold border-b border-white/5 pb-3 mb-5 text-primary flex items-center gap-2">
            Hero Section Cover
          </h3>
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">Hero Title</label>
              <input
                type="text"
                required
                value={heroTitle}
                onChange={(e) => setHeroTitle(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary text-on-surface"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">Hero Subtitle Description</label>
              <textarea
                required
                rows={2}
                value={heroSubtitle}
                onChange={(e) => setHeroSubtitle(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary text-on-surface resize-none"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Financial Parameters and WhatsApp Dispatch */}
        <div>
          <h3 className="text-lg font-bold border-b border-white/5 pb-3 mb-5 text-primary flex items-center gap-2">
            Financials & WhatsApp Config
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">WhatsApp Delivery Number (comma-separated for multiple)</label>
              <input
                type="text"
                required
                placeholder="e.g. 919876543210, 919876543211 (Country code, no +, comma-separated for multiple)"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary text-on-surface font-mono"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">Currency Symbol</label>
              <input
                type="text"
                required
                placeholder="e.g. ₹"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary text-on-surface"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">Delivery Charge (INR)</label>
              <input
                type="number"
                step="0.01"
                required
                value={deliveryCharge}
                onChange={(e) => setDeliveryCharge(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary text-on-surface font-mono"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">GST Tax Rate (e.g. 0.05 for 5%)</label>
              <input
                type="number"
                step="0.0001"
                required
                value={taxRate}
                onChange={(e) => setTaxRate(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary text-on-surface font-mono"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Search Engine Optimization */}
        <div>
          <h3 className="text-lg font-bold border-b border-white/5 pb-3 mb-5 text-primary flex items-center gap-2">
            Search Engine Optimization (SEO)
          </h3>
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">SEO Title Meta Tag</label>
              <input
                type="text"
                required
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary text-on-surface"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">SEO Meta Description</label>
              <textarea
                required
                rows={2}
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary text-on-surface resize-none"
              />
            </div>
          </div>
        </div>
        {/* Section 5: Legal & Disclaimers */}
        <div>
          <h3 className="text-lg font-bold border-b border-white/5 pb-3 mb-5 text-primary flex items-center gap-2">
            Legal & Disclaimers
          </h3>
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">Privacy Policy Content</label>
              <textarea
                rows={8}
                required
                value={privacyPolicy}
                onChange={(e) => setPrivacyPolicy(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-1 focus:ring-primary text-on-surface resize-none font-mono text-xs leading-relaxed"
                placeholder="Enter privacy policy page content here..."
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase font-bold tracking-wider text-on-surface/50">Terms of Service Content</label>
              <textarea
                rows={8}
                required
                value={termsOfService}
                onChange={(e) => setTermsOfService(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-1 focus:ring-primary text-on-surface resize-none font-mono text-xs leading-relaxed"
                placeholder="Enter terms and conditions content here..."
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={saving}
          className="w-full bg-primary hover:bg-primary/95 text-white font-bold py-4 rounded-xl transition-all shadow-lg active:scale-95 text-base flex items-center justify-center gap-2 mt-4"
        >
          <Save className="w-5 h-5" />
          <span>{saving ? "Saving Preferences..." : "Save Preferences"}</span>
        </button>
      </form>
    </div>
  );
}
