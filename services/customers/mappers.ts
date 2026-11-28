import { Timestamp } from "firebase-admin/firestore"

import type {
  Customer,
  CustomerDevice,
  CustomerOverviewStats,
  CustomerPlan,
  CustomerPlanId,
  CustomerStatus,
} from "./types"

export interface BillingAccountDoc {
  uid?: string
  email?: string
  buyerName?: string
  whatsapp?: string
  statusAccount?: string
  planId?: string
  accessDays?: number
  purchaseDate?: string
  purchasedAt?: string
  expirationDate?: string
  ref?: string
  revision?: number
  workspaceGrantVersion?: number
  devices?: Record<string, RawDevice | null | undefined>
  adminNotes?: string
  adminNotesMeta?: string
  updatedAt?: Timestamp | string
}

export interface RawDevice {
  id?: string
  label?: string
  type?: string
  lastLoginAt?: string
}

export interface BillingPurchaseDoc {
  ref?: string
  email?: string
  name?: string
  amount?: number
  currency?: string
  planId?: string
  accessDays?: number
  source?: string
  productId?: string
  orderStatus?: string
  purchasedAt?: string
  createdAt?: string
}

export interface MidtransOrderDoc {
  orderId?: string
  email?: string
  uid?: string
  planId?: string
  amount?: number
  state?: string
  purchasedAt?: string
  settlementTime?: string
  createdAt?: string
}

const EXPIRING_SOON_DAYS = 7

const ID_MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
]

export function toIsoString(value: Timestamp | string | undefined): string {
  if (!value) return ""
  if (typeof value === "string") return value
  if (value instanceof Timestamp) return value.toDate().toISOString()
  if (
    typeof value === "object" &&
    "toDate" in value &&
    typeof (value as { toDate: () => Date }).toDate === "function"
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString()
  }
  return ""
}

export function formatShortDateId(dateStr: string | undefined): string {
  if (!dateStr) return "-"
  const parsed = new Date(dateStr)
  if (Number.isNaN(parsed.getTime())) return dateStr
  const day = String(parsed.getUTCDate()).padStart(2, "0")
  const month = ID_MONTHS_SHORT[parsed.getUTCMonth()] ?? ""
  const year = parsed.getUTCFullYear()
  return `${day} ${month} ${year}`
}

export function formatDateTimeId(dateStr: string | undefined): string {
  if (!dateStr) return "-"
  const parsed = new Date(dateStr)
  if (Number.isNaN(parsed.getTime())) return dateStr
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(parsed) + " WIB"
}

export function formatRupiah(amount: number | undefined): string {
  if (typeof amount !== "number" || Number.isNaN(amount)) return "-"
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount)
}

export function normalizePlan(
  rawPlanId: string | undefined,
  accessDays: number | undefined
): { plan: CustomerPlan; planId: CustomerPlanId; planDetail: string } {
  const id = (rawPlanId ?? "").toLowerCase()
  if (id === "yearly" || (accessDays !== undefined && accessDays >= 360)) {
    return {
      plan: "Tahunan",
      planId: "yearly",
      planDetail: "AU Toolkit Pro (1 Tahun)",
    }
  }
  if (
    id === "semiannual" ||
    (accessDays !== undefined && accessDays >= 170 && accessDays < 360)
  ) {
    return {
      plan: "6 Bulan",
      planId: "semiannual",
      planDetail: "AU Toolkit Pro (6 Bulan)",
    }
  }
  if (id === "tester") {
    return {
      plan: "Tester",
      planId: "tester",
      planDetail: `AU Toolkit Tester (${accessDays ?? 90} Hari)`,
    }
  }
  return {
    plan: "Bulanan",
    planId: "monthly",
    planDetail: "AU Toolkit Pro (1 Bulan)",
  }
}

export function computeDaysRemaining(expirationDateStr: string | undefined): number {
  if (!expirationDateStr) return 0
  // expirationDate is typically YYYY-MM-DD
  const target = new Date(
    expirationDateStr.length === 10
      ? `${expirationDateStr}T23:59:59.999Z`
      : expirationDateStr
  )
  if (Number.isNaN(target.getTime())) return 0
  const diffMs = target.getTime() - Date.now()
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24))
}

export function deriveStatus(
  rawStatusAccount: string | undefined,
  daysRemaining: number
): { status: CustomerStatus; expirationNote: string } {
  const normalized = (rawStatusAccount ?? "").trim().toLowerCase()

  if (normalized === "inactive") {
    return {
      status: "Inactive",
      expirationNote: "Akun dinonaktifkan",
    }
  }

  if (normalized === "expired" || daysRemaining <= 0) {
    const overdue = Math.abs(daysRemaining)
    return {
      status: "Expired",
      expirationNote: overdue === 0 ? "Habis hari ini" : `Habis ${overdue} hari`,
    }
  }

  if (daysRemaining <= EXPIRING_SOON_DAYS) {
    return {
      status: "Expiring",
      expirationNote: `${daysRemaining} hari lagi`,
    }
  }

  return {
    status: "Active",
    expirationNote: `${daysRemaining} hari sisa`,
  }
}

export function deriveDisplayName(
  buyerName: string | undefined,
  purchaseName: string | undefined,
  email: string
): string {
  const cleanBuyer = (buyerName ?? "").trim()
  if (cleanBuyer) return cleanBuyer

  const cleanPurchase = (purchaseName ?? "").trim()
  if (cleanPurchase) return cleanPurchase

  const localPart = email.split("@")[0] ?? "Customer"
  return localPart
    .replace(/[._-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

export function deriveInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "CU"
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase()
  return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase()
}

export function mapDevices(
  rawDevices: BillingAccountDoc["devices"]
): CustomerDevice[] {
  if (!rawDevices || typeof rawDevices !== "object") return []

  const slotLabelMap: Record<string, string> = {
    desktop: "Desktop",
    mobile: "Mobile",
    tablet: "Tablet",
    mobile_2: "Mobile 2",
  }

  const list: CustomerDevice[] = []
  for (const [slot, dev] of Object.entries(rawDevices)) {
    if (!dev || typeof dev !== "object") continue
    list.push({
      slot,
      name: dev.label || slotLabelMap[slot] || slot,
      label: slotLabelMap[slot] || dev.type || slot,
      hwid: dev.id || "-",
      lastLoginAt: dev.lastLoginAt ?? null,
    })
  }
  return list
}

export function formatPaymentSource(
  purchase: BillingPurchaseDoc | undefined,
  midtrans: MidtransOrderDoc | undefined
): { amount: string; method: string; invoiceNumber: string; txDate: string } {
  if (midtrans) {
    return {
      amount: formatRupiah(midtrans.amount),
      method: "Midtrans",
      invoiceNumber: midtrans.orderId || "-",
      txDate: formatDateTimeId(midtrans.purchasedAt || midtrans.createdAt),
    }
  }

  if (purchase) {
    const src = (purchase.source ?? "").toLowerCase()
    const method = src.includes("lynk")
      ? "Lynk.id"
      : src.includes("midtrans")
        ? "Midtrans"
        : src.includes("manual")
          ? "Manual Admin"
          : purchase.source || "-"

    return {
      amount: formatRupiah(purchase.amount),
      method,
      invoiceNumber: purchase.ref || "-",
      txDate: formatDateTimeId(purchase.purchasedAt || purchase.createdAt),
    }
  }

  return {
    amount: "-",
    method: "-",
    invoiceNumber: "-",
    txDate: "-",
  }
}

export function mapBillingAccountToCustomer(
  id: string,
  doc: BillingAccountDoc,
  purchase?: BillingPurchaseDoc,
  midtrans?: MidtransOrderDoc
): Customer {
  const email = (doc.email ?? "").trim()
  const name = deriveDisplayName(doc.buyerName, purchase?.name, email)
  const initials = deriveInitials(name)
  const { plan, planId, planDetail } = normalizePlan(doc.planId, doc.accessDays)
  const daysRemaining = computeDaysRemaining(doc.expirationDate)
  const { status, expirationNote } = deriveStatus(
    doc.statusAccount,
    daysRemaining
  )
  const devices = mapDevices(doc.devices)
  const devicesUsed = devices.length
  const devicesMax = Math.max(2, devicesUsed)
  const payment = formatPaymentSource(purchase, midtrans)
  const updatedAtIso = toIsoString(doc.updatedAt)

  return {
    id,
    uid: doc.uid || "-",
    initials,
    name,
    email,
    whatsapp: doc.whatsapp?.trim() || "-",
    verified: Boolean(doc.uid),
    plan,
    planId,
    planDetail,
    status,
    rawStatusAccount: doc.statusAccount || "Expired",
    expirationDate: formatShortDateId(doc.expirationDate),
    expirationIso: doc.expirationDate || "",
    expirationNote,
    daysRemaining,
    devicesUsed,
    devicesMax,
    devices,
    paymentAmount: payment.amount,
    paymentMethod: payment.method,
    invoiceNumber: payment.invoiceNumber !== "-" ? payment.invoiceNumber : doc.ref || "-",
    transactionDate:
      payment.txDate !== "-"
        ? payment.txDate
        : formatDateTimeId(doc.purchasedAt),
    registeredSince: formatShortDateId(doc.purchaseDate || doc.purchasedAt),
    autoRenewal: "Nonaktif",
    notes:
      doc.adminNotes?.trim() ||
      "Belum ada catatan internal dari tim support untuk pelanggan ini.",
    notesMeta:
      doc.adminNotesMeta?.trim() ||
      (updatedAtIso
        ? `Update terakhir • ${formatShortDateId(updatedAtIso)}`
        : "Sinkronisasi Firestore"),
    updatedAtIso,
  }
}

export function computeOverviewStats(
  customers: Customer[]
): CustomerOverviewStats {
  let active = 0
  let expiringSoon = 0
  let expired = 0
  let inactive = 0

  for (const c of customers) {
    if (c.status === "Active") active += 1
    else if (c.status === "Expiring") expiringSoon += 1
    else if (c.status === "Inactive") inactive += 1
    else expired += 1
  }

  return {
    total: customers.length,
    active,
    expiringSoon,
    expired,
    inactive,
  }
}
