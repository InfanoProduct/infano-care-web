"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, CalendarDays, Mail, MapPin, Phone, RotateCcw, ShieldAlert, ShoppingBag, Trash2, User } from "lucide-react";
import { toast } from "react-hot-toast";
import { apiClient } from "@/lib/api-client";
import { getCurrencySymbol } from "@/lib/utils";

interface AdminUserOrderItem {
  id: string;
  quantity: number;
  price: number;
  product?: {
    title?: string | null;
  } | null;
}

interface AdminUserOrder {
  id: string;
  invoiceId?: string | null;
  createdAt: string;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  totalAmount: number;
  currency?: string;
  country?: string | null;
  shippingAddress?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  items: AdminUserOrderItem[];
}

interface UserOverviewResponse {
  user: {
    id: string;
    phone: string;
    email?: string | null;
    role: string;
    accountStatus: string;
    createdAt: string;
    birthMonth?: number | null;
    birthYear?: number | null;
    ageAtSignup?: number | null;
  };
  profile?: {
    displayName?: string | null;
  } | null;
  orders: AdminUserOrder[];
}

function formatDate(value?: string | null): string {
  if (!value) return "Not provided";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not provided";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatBirthDetails(user: UserOverviewResponse["user"]): string {
  if (user.birthMonth && user.birthYear) return `${user.birthMonth}/${user.birthYear}`;
  if (user.ageAtSignup) return `${user.ageAtSignup} years old at signup`;
  return "Not provided";
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

function statusStyle(status: string): string {
  switch (status.toUpperCase()) {
    case "COMPLETED":
    case "DELIVERED":
    case "PAID":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "CANCELLED":
    case "FAILED":
    case "REFUNDED":
      return "bg-rose-50 text-rose-700 border-rose-200";
    case "SHIPPED":
    case "PROCESSING":
      return "bg-blue-50 text-blue-700 border-blue-200";
    default:
      return "bg-amber-50 text-amber-700 border-amber-200";
  }
}

export default function UserDetailPage() {
  const { id: userId } = useParams<{ id: string }>();
  const [isUpdating, setIsUpdating] = useState(false);
  const {
    data,
    error,
    isLoading,
    refetch: refetchUser,
  } = useQuery({
    queryKey: ["admin-user-overview", userId],
    queryFn: () => apiClient.get<UserOverviewResponse>(`/admin/users/${userId}/overview`),
    enabled: Boolean(userId),
  });

  const handleUpdateStatus = async (newStatus: "ACTIVE" | "SUSPENDED") => {
    try {
      setIsUpdating(true);
      await apiClient.patch(`/admin/users/${userId}/status`, { status: newStatus });
      toast.success(`User status changed to ${newStatus}`);
      await refetchUser();
    } catch (updateError: unknown) {
      console.error("Failed to change status", updateError);
      toast.error(errorMessage(updateError, "Failed to change account status."));
    } finally {
      setIsUpdating(false);
    }
  };

  const handleResetUserData = async () => {
    if (!window.confirm("Reset this user's data? This removes learner profiles, progress, journals, and orders.")) return;
    try {
      setIsUpdating(true);
      await apiClient.post(`/admin/users/${userId}/reset-data`);
      toast.success("User data reset successfully");
      await refetchUser();
    } catch (resetError: unknown) {
      console.error("Failed to reset user data", resetError);
      toast.error(errorMessage(resetError, "Failed to reset user data."));
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!window.confirm("Permanently delete this user and all associated data?")) return;
    try {
      setIsUpdating(true);
      await apiClient.delete(`/admin/users/${userId}`);
      toast.success("User and associated data permanently deleted");
      window.location.assign("/admin/users");
    } catch (deleteError: unknown) {
      console.error("Failed to delete user", deleteError);
      toast.error(errorMessage(deleteError, "Failed to delete user."));
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <ShieldAlert className="mx-auto mb-4 h-12 w-12 text-rose-500" />
        <h2 className="text-xl font-semibold text-slate-800">Unable to load user</h2>
        <p className="mt-2 text-sm text-slate-500">
          {error instanceof Error ? error.message : "User details are unavailable."}
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <button type="button" onClick={() => void refetchUser()} className="rounded-xl bg-primary px-4 py-2 text-sm font-bold text-white">
            Try again
          </button>
          <Link href="/admin/users" className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600">
            Back to users
          </Link>
        </div>
      </div>
    );
  }

  const { user, profile, orders = [] } = data;
  const details = [
    { label: "Phone", value: user.phone, Icon: Phone },
    { label: "Email", value: user.email || "Not provided", Icon: Mail },
    { label: "Role", value: user.role, Icon: User },
    { label: "Date of birth / age", value: formatBirthDetails(user), Icon: CalendarDays },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-12">
      <header className="flex flex-col justify-between gap-5 border-b border-slate-200 pb-6 lg:flex-row lg:items-center">
        <div className="flex items-start gap-4">
          <Link
            href="/admin/users"
            aria-label="Back to users"
            className="mt-1 rounded-xl border border-slate-200 bg-white p-3 text-slate-600 shadow-sm transition hover:bg-slate-50"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-800">
                {profile?.displayName || "Community Member"}
              </h1>
              <span className={`rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                user.accountStatus === "ACTIVE"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-amber-200 bg-amber-50 text-amber-700"
              }`}>
                {user.accountStatus}
              </span>
            </div>
            <p className="mt-1 text-xs font-medium text-slate-400">
              Joined {formatDate(user.createdAt)} <span className="mx-1">·</span> ID: {user.id}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 lg:justify-end">
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => void handleUpdateStatus(user.accountStatus === "ACTIVE" ? "SUSPENDED" : "ACTIVE")}
            className="rounded-xl bg-slate-800 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-slate-700 disabled:opacity-50"
          >
            {user.accountStatus === "ACTIVE" ? "Suspend user" : "Activate user"}
          </button>
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => void handleResetUserData()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-amber-700 disabled:opacity-50"
          >
            <RotateCcw size={14} /> Reset data
          </button>
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => void handleDeleteUser()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-rose-700 disabled:opacity-50"
          >
            <Trash2 size={14} /> Delete user
          </button>
        </div>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">
          <User className="text-primary" size={21} />
          <div>
            <h2 className="text-base font-bold text-slate-800">Basic details</h2>
            <p className="mt-0.5 text-xs text-slate-400">Account and contact information</p>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {details.map(({ label, value, Icon }) => (
            <div key={label} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
              <div className="mb-2 flex items-center gap-2 text-slate-400">
                <Icon size={15} />
                <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
              </div>
              <p className="break-words text-sm font-semibold text-slate-700">{value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-5 flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <ShoppingBag className="text-rose-500" size={21} />
            <div>
              <h2 className="text-base font-bold text-slate-800">Order details</h2>
              <p className="mt-0.5 text-xs text-slate-400">Purchases and delivery information</p>
            </div>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
            {orders.length} {orders.length === 1 ? "order" : "orders"}
          </span>
        </div>

        {orders.length === 0 ? (
          <div className="py-10 text-center">
            <ShoppingBag className="mx-auto mb-3 text-slate-300" size={28} />
            <p className="text-sm font-semibold text-slate-500">No orders found for this user.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const shippingAddress = [
                order.shippingAddress,
                order.city,
                order.state,
                order.pincode,
              ].filter(Boolean).join(", ");

              return (
                <Link
                  key={order.id}
                  href={`/admin/orders/${order.id}`}
                  className="block rounded-xl border border-slate-200 bg-white p-4 transition hover:border-primary/40 hover:shadow-sm sm:p-5"
                >
                  <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-3 sm:flex-row sm:items-start">
                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        Order {order.invoiceId || `#${order.id.slice(0, 8)}`}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">{formatDate(order.createdAt)}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {[order.orderStatus, order.paymentStatus].map((status) => (
                        <span key={status} className={`rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase ${statusStyle(status)}`}>
                          {status}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2 py-4">
                    {order.items.length > 0 ? order.items.map((item) => (
                      <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                        <span className="font-medium text-slate-700">
                          {item.product?.title || "Product"} <span className="text-slate-400">× {item.quantity}</span>
                        </span>
                        <span className="font-semibold text-slate-600">
                          {getCurrencySymbol(order)}{item.price.toLocaleString("en-IN")}
                        </span>
                      </div>
                    )) : (
                      <p className="text-sm text-slate-400">No line items available.</p>
                    )}
                  </div>

                  <div className="flex flex-col gap-3 border-t border-slate-100 pt-3 text-xs sm:flex-row sm:items-end sm:justify-between">
                    <div className="space-y-1 text-slate-500">
                      <p>Payment: <span className="font-semibold text-slate-700">{order.paymentMethod}</span></p>
                      {shippingAddress && (
                        <p className="flex items-start gap-1.5">
                          <MapPin size={14} className="mt-0.5 shrink-0" />
                          <span>{shippingAddress}</span>
                        </p>
                      )}
                    </div>
                    <p className="text-sm font-bold text-slate-800">
                      Total: {getCurrencySymbol(order)}{order.totalAmount.toLocaleString("en-IN")}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
