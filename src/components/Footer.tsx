"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";

const InstagramIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const FacebookIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const TwitterIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
  </svg>
);

const footerLinks = [
  { href: "/menu", label: "Menu" },
  { href: "/about", label: "Our Story" },
  { href: "/contact", label: "Contact" },
  { href: "/cart", label: "Cart" },
];

const supportLinks = [
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-of-service", label: "Terms of Service" },
];

export default function Footer() {
  const pathname = usePathname();
  const { settings } = useSettings();
  const isAdmin = pathname.startsWith("/admin");
  if (isAdmin) return null;

  return (
    <footer className="bg-surface-container-lowest border-t border-outline-variant w-full py-16">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 px-5 md:px-16 max-w-[1280px] mx-auto">
        {/* Brand */}
        <div className="col-span-1">
          <Link href="/" className="inline-block mb-4">
            {settings.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt={settings.restaurantName}
                className="h-10 w-auto object-contain max-w-[180px]"
              />
            ) : (
              <span className="text-2xl font-extrabold tracking-tighter text-on-surface">
                {settings.restaurantName.toUpperCase()}
              </span>
            )}
          </Link>
          <p className="text-on-surface-variant text-sm mb-6 leading-relaxed">
            {settings.tagline || "Premium fast food redefined for the modern lifestyle. Every bite crafted to perfection."}
          </p>
          <div className="flex gap-3">
            <a href="#" className="w-10 h-10 rounded-full border border-outline-variant flex items-center justify-center hover:bg-white/5 hover:border-primary transition-all">
              <InstagramIcon className="w-4 h-4 text-on-surface-variant" />
            </a>
            <a href="#" className="w-10 h-10 rounded-full border border-outline-variant flex items-center justify-center hover:bg-white/5 hover:border-primary transition-all">
              <FacebookIcon className="w-4 h-4 text-on-surface-variant" />
            </a>
            <a href="#" className="w-10 h-10 rounded-full border border-outline-variant flex items-center justify-center hover:bg-white/5 hover:border-primary transition-all">
              <TwitterIcon className="w-4 h-4 text-on-surface-variant" />
            </a>
          </div>
        </div>

        {/* Explore */}
        <div>
          <h5 className="label-caps text-secondary mb-6">EXPLORE</h5>
          <ul className="space-y-4">
            {footerLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="label-caps text-on-surface-variant hover:text-on-surface transition-colors">
                  {link.label.toUpperCase()}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Support */}
        <div>
          <h5 className="label-caps text-secondary mb-6">SUPPORT</h5>
          <ul className="space-y-4">
            {supportLinks.map((link) => (
              <li key={link.label}>
                <Link href={link.href} className="label-caps text-on-surface-variant hover:text-on-surface transition-colors">
                  {link.label.toUpperCase()}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact Info */}
        <div>
          <h5 className="label-caps text-secondary mb-6">CONTACT</h5>
          <div className="space-y-4 text-sm text-on-surface-variant">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 mt-0.5 text-primary shrink-0" />
              <span>{settings.address}</span>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 mt-0.5 text-primary shrink-0" />
              <div className="flex flex-col gap-1">
                {settings.contactNumber.split(",").map((num) => {
                  const cleaned = num.trim();
                  if (!cleaned) return null;
                  return (
                    <a key={cleaned} href={`tel:${cleaned.replace(/\s+/g, "")}`} className="hover:text-on-surface transition-colors">
                      {cleaned}
                    </a>
                  );
                })}
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 mt-0.5 text-primary shrink-0" />
              <div className="flex flex-col gap-1">
                {settings.email.split(",").map((em) => {
                  const cleaned = em.trim();
                  if (!cleaned) return null;
                  return (
                    <a key={cleaned} href={`mailto:${cleaned}`} className="hover:text-on-surface transition-colors">
                      {cleaned}
                    </a>
                  );
                })}
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 mt-0.5 text-primary shrink-0" />
              <span>{settings.openingHours}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 md:px-16 max-w-[1280px] mx-auto mt-16 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="label-caps text-on-surface-variant opacity-60 text-center md:text-left">
          © {new Date().getFullYear()} {settings.restaurantName.toUpperCase()}. ALL RIGHTS RESERVED.
        </p>
        <p className="label-caps text-on-surface-variant opacity-60 text-center md:text-right font-medium">
          Designed & Developed by Syed Tanzeel Maqsood
        </p>
      </div>
    </footer>
  );
}
