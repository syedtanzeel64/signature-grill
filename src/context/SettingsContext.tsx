"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

export interface Settings {
  logoUrl: string | null;
  restaurantName: string;
  tagline: string;
  contactNumber: string;
  email: string;
  address: string;
  heroTitle: string;
  heroSubtitle: string;
  whatsappNumber: string;
  deliveryCharge: number;
  taxRate: number;
  currency: string;
  openingHours: string;
  seoTitle: string;
  seoDescription: string;
  privacyPolicy: string;
  termsOfService: string;
}

interface SettingsContextType {
  settings: Settings;
  loading: boolean;
  refetchSettings: () => Promise<void>;
}

const DEFAULT_SETTINGS: Settings = {
  logoUrl: null,
  restaurantName: "Signature Grill",
  tagline: "Premium Fast Food Experience",
  contactNumber: "+91 98765 43210",
  email: "hello@signaturegrill.com",
  address: "102 Luxury Boulevard, Gourmet Market, SG 11002",
  heroTitle: "Taste the Real Flavor",
  heroSubtitle: "Experience the pinnacle of culinary indulgence with our chef-crafted gourmet fast food collection.",
  whatsappNumber: "919876543210",
  deliveryCharge: 50.00,
  taxRate: 0.05,
  currency: "₹",
  openingHours: "Mon - Sun: 11:00 AM - 11:30 PM",
  seoTitle: "Signature Grill | Premium Fast Food Restaurant",
  seoDescription: "Signature Grill is a premium, digital-first fast food dining experience serving gourmet burgers, pizzas, momos, shawarma, and more.",
  privacyPolicy: "This is our default privacy policy content. Please edit this in Admin Settings.",
  termsOfService: "This is our default terms and conditions content. Please edit this in Admin Settings.",
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch("/api/settings");
      const data = await res.json();
      if (data.success && data.settings) {
        setSettings({
          ...data.settings,
          deliveryCharge: Number(data.settings.deliveryCharge),
          taxRate: Number(data.settings.taxRate),
        });
      }
    } catch (err) {
      console.error("Failed to load settings, using defaults:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  return (
    <SettingsContext.Provider
      value={{
        settings,
        loading,
        refetchSettings: fetchSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) throw new Error("useSettings must be used within SettingsProvider");
  return context;
}
