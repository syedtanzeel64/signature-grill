"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  TrendingUp,
  ShoppingBag,
  Grid,
  Layers,
  ArrowRight,
  RefreshCw,
  Clock,
  CheckCircle2,
  XCircle,
  Play,
} from "lucide-react";
import { useSettings } from "@/context/SettingsContext";

interface RecentOrder {
  id: string;
  customerName: string;
  customerPhone: string;
  total: number;
  status: string;
  createdAt: string;
}

interface Stats {
  totalRevenue: number;
  ordersCount: number;
  productsCount: number;
  categoriesCount: number;
  pendingOrdersCount: number;
  recentOrders: RecentOrder[];
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { settings } = useSettings();

  async function fetchStats() {
    try {
      const res = await fetch("/api/admin/stats");
      const data = await res.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (err) {
      console.error("Failed to load dashboard statistics:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    fetchStats();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchStats();
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-on-surface/50">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
        <span className="text-xs uppercase font-bold tracking-widest font-mono">Assembling metrics...</span>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING":
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded-full w-fit">
            <Clock className="w-3.5 h-3.5" /> PENDING
          </span>
        );
      case "PREPARING":
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-blue-400 bg-blue-400/10 border border-blue-400/20 rounded-full w-fit">
            <Play className="w-3.5 h-3.5" /> PREPARING
          </span>
        );
      case "DELIVERED":
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-green-400 bg-green-400/10 border border-green-400/20 rounded-full w-fit">
            <CheckCircle2 className="w-3.5 h-3.5" /> DELIVERED
          </span>
        );
      case "CANCELLED":
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-red-400 bg-red-400/10 border border-red-400/20 rounded-full w-fit">
            <XCircle className="w-3.5 h-3.5" /> CANCELLED
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 text-xs font-semibold text-on-surface/60 bg-white/5 border border-white/10 rounded-full w-fit">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <span className="text-xs font-mono font-bold tracking-widest text-primary uppercase mb-1 block">
            ADMIN OVERVIEW
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight">Dashboard</h1>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 text-xs font-bold bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2.5 rounded-xl transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
          <span>Refresh Stats</span>
        </button>
      </div>

      {/* Grid Statistics */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Revenue */}
          <div className="bg-surface/30 border border-white/5 p-6 rounded-2xl flex flex-col gap-3 shadow-md relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-2xl -z-10 group-hover:bg-primary/10 transition-colors"></div>
            <div className="flex justify-between items-start">
              <span className="text-xs uppercase font-bold tracking-wider text-on-surface/50">Total Revenue</span>
              <div className="p-2 bg-primary/10 text-primary rounded-xl border border-primary/20">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>
            <div>
              <p className="text-2xl font-black text-on-surface">
                {settings.currency}{stats.totalRevenue.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <p className="text-[10px] text-on-surface/40 mt-1 font-medium">Excluding cancelled orders</p>
            </div>
          </div>

          {/* Pending Orders */}
          <div className="bg-surface/30 border border-white/5 p-6 rounded-2xl flex flex-col gap-3 shadow-md relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl -z-10 group-hover:bg-amber-500/10 transition-colors"></div>
            <div className="flex justify-between items-start">
              <span className="text-xs uppercase font-bold tracking-wider text-on-surface/50">Pending Orders</span>
              <div className="p-2 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20">
                <ShoppingBag className="w-5 h-5" />
              </div>
            </div>
            <div>
              <p className="text-2xl font-black text-on-surface">{stats.pendingOrdersCount}</p>
              <p className="text-[10px] text-on-surface/40 mt-1 font-medium">Require kitchen dispatch</p>
            </div>
          </div>

          {/* Active Products */}
          <div className="bg-surface/30 border border-white/5 p-6 rounded-2xl flex flex-col gap-3 shadow-md relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-2xl -z-10 group-hover:bg-blue-500/10 transition-colors"></div>
            <div className="flex justify-between items-start">
              <span className="text-xs uppercase font-bold tracking-wider text-on-surface/50">Active Products</span>
              <div className="p-2 bg-blue-500/10 text-blue-400 rounded-xl border border-blue-500/20">
                <Layers className="w-5 h-5" />
              </div>
            </div>
            <div>
              <p className="text-2xl font-black text-on-surface">{stats.productsCount}</p>
              <p className="text-[10px] text-on-surface/40 mt-1 font-medium">In catalog list</p>
            </div>
          </div>

          {/* Categories count */}
          <div className="bg-surface/30 border border-white/5 p-6 rounded-2xl flex flex-col gap-3 shadow-md relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-2xl -z-10 group-hover:bg-purple-500/10 transition-colors"></div>
            <div className="flex justify-between items-start">
              <span className="text-xs uppercase font-bold tracking-wider text-on-surface/50">Categories</span>
              <div className="p-2 bg-purple-500/10 text-purple-400 rounded-xl border border-purple-500/20">
                <Grid className="w-5 h-5" />
              </div>
            </div>
            <div>
              <p className="text-2xl font-black text-on-surface">{stats.categoriesCount}</p>
              <p className="text-[10px] text-on-surface/40 mt-1 font-medium">Curated food sections</p>
            </div>
          </div>
        </div>
      )}

      {/* Recent Orders Section */}
      <div className="bg-surface/20 border border-white/5 rounded-3xl p-6 md:p-8 mt-4 shadow-xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">Recent Order Manifests</h2>
          <Link
            href="/admin/orders"
            className="text-primary font-bold text-sm hover:underline flex items-center gap-1 group"
          >
            <span>All Orders</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {stats && stats.recentOrders.length === 0 ? (
          <div className="text-center py-12 text-on-surface/40">
            No orders logged in database yet. Place orders via checkout to preview metrics!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-white/10 text-on-surface/50 font-bold uppercase tracking-wider text-xs">
                  <th className="py-4 font-semibold">Customer</th>
                  <th className="py-4 font-semibold">Phone</th>
                  <th className="py-4 font-semibold">Date</th>
                  <th className="py-4 font-semibold">Total Amount</th>
                  <th className="py-4 font-semibold">Status</th>
                  <th className="py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {stats?.recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-white/2 transition-all">
                    <td className="py-4 font-bold text-on-surface">{order.customerName}</td>
                    <td className="py-4 text-on-surface/75">{order.customerPhone}</td>
                    <td className="py-4 text-on-surface/50">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="py-4 font-bold text-primary">{settings.currency}{order.total.toFixed(2)}</td>
                    <td className="py-4">{getStatusBadge(order.status)}</td>
                    <td className="py-4 text-right">
                      <Link
                        href={`/admin/orders?id=${order.id}`}
                        className="text-xs bg-white/5 hover:bg-primary hover:text-white border border-white/10 px-3 py-1.5 rounded-lg font-bold transition-all inline-block"
                      >
                        Inspect
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
