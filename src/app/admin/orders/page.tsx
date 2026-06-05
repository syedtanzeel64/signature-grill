"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Search,
  Clock,
  Play,
  CheckCircle2,
  XCircle,
  Trash2,
  Eye,
  X,
  ExternalLink,
  ChevronRight,
  Printer,
  Info,
} from "lucide-react";
import { useSettings } from "@/context/SettingsContext";

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  kcal?: number;
  image?: string;
}

interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  items: OrderItem[] | any; // prisma returns JSON, we parse it
  subtotal: number;
  deliveryCharge: number;
  tax: number;
  total: number;
  notes: string | null;
  status: string;
  createdAt: string;
}

export default function AdminOrdersPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const highlightId = searchParams.get("id");

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [inspectingOrder, setInspectingOrder] = useState<Order | null>(null);
  const { settings } = useSettings();

  async function fetchOrders() {
    try {
      const res = await fetch("/api/orders");
      const data = await res.json();
      if (data.success && data.orders) {
        setOrders(data.orders);
      }
    } catch (err) {
      console.error("Failed to fetch orders:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchOrders();
  }, []);

  // Auto-inspect highlight order from URL query param
  useEffect(() => {
    if (highlightId && orders.length > 0) {
      const match = orders.find((o) => o.id === highlightId);
      if (match) {
        setInspectingOrder(match);
        // Clear query param without full page reload
        router.push("/admin/orders");
      }
    }
  }, [highlightId, orders, router]);

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();
      if (data.success) {
        // Update local state
        setOrders(
          orders.map((o) => (o.id === id ? { ...o, status: newStatus } : o))
        );
        if (inspectingOrder && inspectingOrder.id === id) {
          setInspectingOrder({ ...inspectingOrder, status: newStatus });
        }
      } else {
        alert("Failed to update status: " + data.error);
      }
    } catch (err) {
      console.error("Update status error:", err);
    }
  };

  const handleDeleteOrder = async (id: string) => {
    if (!confirm("Are you sure you want to delete this order record permanently?")) return;

    try {
      const res = await fetch(`/api/orders/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setOrders(orders.filter((o) => o.id !== id));
        if (inspectingOrder && inspectingOrder.id === id) {
          setInspectingOrder(null);
        }
      } else {
        alert("Failed to delete order: " + data.error);
      }
    } catch (err) {
      console.error("Delete order error:", err);
    }
  };

  // Filter orders
  const filteredOrders = orders.filter((order) => {
    const matchesStatus = statusFilter === "ALL" || order.status === statusFilter;
    const matchesSearch =
      order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerPhone.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "text-amber-400 border-amber-400/20 bg-amber-400/10";
      case "PREPARING":
        return "text-blue-400 border-blue-400/20 bg-blue-400/10";
      case "DELIVERED":
        return "text-green-400 border-green-400/20 bg-green-400/10";
      case "CANCELLED":
        return "text-red-400 border-red-400/20 bg-red-400/10";
      default:
        return "text-on-surface/60 border-white/10 bg-white/5";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "PENDING":
        return <Clock className="w-3.5 h-3.5" />;
      case "PREPARING":
        return <Play className="w-3.5 h-3.5" />;
      case "DELIVERED":
        return <CheckCircle2 className="w-3.5 h-3.5" />;
      case "CANCELLED":
        return <XCircle className="w-3.5 h-3.5" />;
      default:
        return null;
    }
  };

  // Safe parse for JSON items stored in DB
  const getParsedItems = (itemsField: any): OrderItem[] => {
    if (typeof itemsField === "string") {
      try {
        return JSON.parse(itemsField);
      } catch {
        return [];
      }
    }
    if (Array.isArray(itemsField)) {
      return itemsField;
    }
    return [];
  };

  return (
    <div className="flex flex-col gap-8 text-on-surface">
      {/* Header */}
      <div>
        <span className="text-xs font-mono font-bold tracking-widest text-primary uppercase mb-1 block">
          ORDER FULFILLMENT
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight">Manage Orders</h1>
      </div>

      {/* Filter and Search Bar Row */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Status Filters */}
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          {["ALL", "PENDING", "PREPARING", "DELIVERED", "CANCELLED"].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                statusFilter === status
                  ? "bg-primary border-primary text-white"
                  : "bg-surface/30 border-white/5 text-on-surface/60 hover:bg-surface/50"
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full md:max-w-xs">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface/40 w-4 h-4" />
          <input
            type="text"
            placeholder="Search customer, phone, ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface/30 border border-white/10 rounded-xl py-2.5 pl-11 pr-4 text-xs text-on-surface focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary placeholder:text-on-surface/30"
          />
        </div>
      </div>

      {/* Main Content Grid */}
      {loading ? (
        <div className="text-center py-20 text-on-surface/40">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <span className="text-xs font-mono uppercase tracking-wider">Retrieving logs...</span>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="text-center py-20 bg-surface/10 border border-white/5 rounded-3xl text-on-surface/40">
          No order records match the criteria.
        </div>
      ) : (
        <div className="bg-surface/20 border border-white/5 rounded-3xl p-6 md:p-8 shadow-xl overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-white/10 text-on-surface/50 font-bold uppercase tracking-wider text-xs">
                <th className="py-4 text-left">Customer</th>
                <th className="py-4 text-left">Phone</th>
                <th className="py-4 text-left">Date & Time</th>
                <th className="py-4 text-left">Items Count</th>
                <th className="py-4 text-left">Total Amount</th>
                <th className="py-4 text-left">Status</th>
                <th className="py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredOrders.map((order) => {
                const parsedItems = getParsedItems(order.items);
                const itemsCount = parsedItems.reduce((acc, i) => acc + i.quantity, 0);

                return (
                  <tr key={order.id} className="hover:bg-white/2 transition-all">
                    <td className="py-4 font-bold text-on-surface">{order.customerName}</td>
                    <td className="py-4 text-on-surface/75">{order.customerPhone}</td>
                    <td className="py-4 text-on-surface/50">
                      {new Date(order.createdAt).toLocaleString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="py-4 text-on-surface/70 font-mono font-medium">{itemsCount} items</td>
                    <td className="py-4 font-extrabold text-primary">{settings.currency}{Number(order.total).toFixed(2)}</td>
                    <td className="py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold border rounded-full ${getStatusColor(order.status)}`}>
                        {getStatusIcon(order.status)}
                        {order.status}
                      </span>
                    </td>
                    <td className="py-4 text-right flex items-center justify-end gap-2.5">
                      <button
                        onClick={() => setInspectingOrder(order)}
                        className="p-2 bg-white/5 hover:bg-white/10 text-on-surface border border-white/10 rounded-lg transition-all"
                        title="View details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteOrder(order.id)}
                        className="p-2 bg-white/5 hover:bg-red-500/10 text-on-surface/50 hover:text-red-400 border border-white/10 hover:border-red-500/20 rounded-lg transition-all"
                        title="Delete record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* 4. Inspect Order Details Drawer/Modal */}
      {inspectingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setInspectingOrder(null)}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />

          <div className="relative w-full max-w-[650px] bg-surface-container-high border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl z-10 max-h-[90vh] overflow-y-auto">
            {/* Close */}
            <button
              onClick={() => setInspectingOrder(null)}
              className="absolute top-6 right-6 bg-white/5 border border-white/10 p-2 rounded-full hover:bg-white/10"
            >
              <X className="w-4.5 h-4.5" />
            </button>

            <h3 className="text-xl font-bold mb-6 pb-4 border-b border-white/5 flex items-center gap-2">
              Order Manifest <span className="text-xs font-mono text-on-surface/40 pr-8 overflow-hidden truncate max-w-[120px]">{inspectingOrder.id}</span>
            </h3>

            {/* Quick Status Setter */}
            <div className="mb-6 bg-white/3 border border-white/5 p-4 rounded-2xl">
              <label className="text-[10px] font-bold uppercase tracking-wider text-on-surface/50 mb-2 block">Set Kitchen Status</label>
              <div className="flex flex-wrap gap-2">
                {["PENDING", "PREPARING", "DELIVERED", "CANCELLED"].map((status) => (
                  <button
                    key={status}
                    onClick={() => handleUpdateStatus(inspectingOrder.id, status)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                      inspectingOrder.status === status
                        ? "bg-primary border-primary text-white"
                        : "bg-black/20 border-white/5 text-on-surface/60 hover:bg-white/5"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {/* Customer Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 bg-white/2 border border-white/5 p-5 rounded-2xl text-sm leading-relaxed">
              <div>
                <p className="text-[10px] font-bold text-on-surface/40 uppercase tracking-wider mb-1">Customer Name</p>
                <p className="font-bold">{inspectingOrder.customerName}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-on-surface/40 uppercase tracking-wider mb-1">Contact Phone</p>
                <p className="font-mono">{inspectingOrder.customerPhone}</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-[10px] font-bold text-on-surface/40 uppercase tracking-wider mb-1">Delivery Address</p>
                <p className="font-light">{inspectingOrder.customerAddress}</p>
              </div>
              {inspectingOrder.notes && (
                <div className="md:col-span-2">
                  <p className="text-[10px] font-bold text-on-surface/40 uppercase tracking-wider mb-1">Special Instructions</p>
                  <p className="italic text-orange-400 font-light">"{inspectingOrder.notes}"</p>
                </div>
              )}
            </div>

            {/* Items */}
            <h4 className="font-bold text-sm mb-3 uppercase tracking-wider text-on-surface/50">Order Items</h4>
            <div className="flex flex-col gap-3.5 mb-8">
              {getParsedItems(inspectingOrder.items).map((item) => (
                <div key={item.id} className="flex justify-between items-center text-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 relative bg-surface border border-white/5 rounded-lg overflow-hidden flex-shrink-0">
                      {item.image ? (
                        <img src={item.image} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] text-on-surface/30">Food</div>
                      )}
                    </div>
                    <div>
                      <p className="font-bold">{item.name}</p>
                      <p className="text-[10px] text-on-surface/50">{settings.currency}{Number(item.price).toFixed(2)} each</p>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-on-surface/80">
                    {item.quantity} x {settings.currency}{Number(item.price).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            {/* Price Calculations */}
            <div className="border-t border-white/5 pt-6 flex flex-col gap-3 text-sm border-b border-white/5 pb-6 mb-6">
              <div className="flex justify-between text-on-surface/50">
                <span>Subtotal</span>
                <span>{settings.currency}{Number(inspectingOrder.subtotal).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-on-surface/50">
                <span>Delivery Charge</span>
                <span>{settings.currency}{Number(inspectingOrder.deliveryCharge).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-on-surface/50">
                <span>GST Tax</span>
                <span>{settings.currency}{Number(inspectingOrder.tax).toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-extrabold text-base pt-2 text-primary border-t border-white/5">
                <span>Estimated Grand Total</span>
                <span>{settings.currency}{Number(inspectingOrder.total).toFixed(2)}</span>
              </div>
            </div>

            {/* Print or Direct Chat Action */}
            <div className="flex gap-4">
              <button
                onClick={() => window.print()}
                className="flex-grow flex items-center justify-center gap-2 bg-white/5 border border-white/10 hover:bg-white/10 text-on-surface py-3 rounded-xl font-bold transition-all text-xs"
              >
                <Printer className="w-4 h-4" />
                <span>Print Receipt</span>
              </button>
              <a
                href={`https://wa.me/${inspectingOrder.customerPhone.replace(/\D/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-grow flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white py-3 rounded-xl font-bold transition-all text-xs"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Contact Customer</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
