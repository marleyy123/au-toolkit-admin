import crypto from "node:crypto"
import { unstable_cache } from "next/cache"

import { getAdminAuth, getAdminDb } from "@/lib/firebase-admin"
import {
  computeOverviewStats,
  mapBillingAccountToCustomer,
  type BillingAccountDoc,
  type BillingPurchaseDoc,
  type MidtransOrderDoc,
} from "./mappers"
import type {
  ActionResult,
  CreateCustomerInput,
  CustomersPageData,
} from "./types"

const BILLING_ACCOUNTS = "billingAccounts"
const BILLING_PURCHASES = "billingPurchases"
const MIDTRANS_ORDERS = "midtransOrders"
const WORKSPACE_ACCESS = "workspaceAccess"
const BILLING_ADMIN_AUDIT = "billingAdminAudit"

function hashEmail(email: string): string {
  return crypto
    .createHash("sha256")
    .update(email.trim().toLowerCase())
    .digest("hex")
}

function addDaysToIsoDate(baseDateStr: string | undefined, days: number): string {
  const now = new Date()
  let base = now

  if (baseDateStr) {
    const parsed = new Date(
      baseDateStr.length === 10 ? `${baseDateStr}T00:00:00.000Z` : baseDateStr
    )
    if (!Number.isNaN(parsed.getTime()) && parsed.getTime() > now.getTime()) {
      base = parsed
    }
  }

  const next = new Date(base.getTime() + days * 24 * 60 * 60 * 1000)
  return next.toISOString().slice(0, 10)
}

function toExpiresAtMs(expirationDateIso: string): number {
  return new Date(`${expirationDateIso}T23:59:59.999Z`).getTime()
}

async function writeAdminAudit(
  email: string,
  before: Record<string, unknown> | null,
  after: Record<string, unknown>,
  actor = "au-toolkit-admin"
) {
  const db = getAdminDb()
  const nowIso = new Date().toISOString()
  await db.collection(BILLING_ADMIN_AUDIT).add({
    email,
    before,
    after,
    actor,
    createdAt: nowIso,
  })
}

async function syncWorkspaceAccess(
  uid: string | undefined,
  email: string,
  active: boolean,
  expirationDateIso: string
) {
  if (!uid) return
  const db = getAdminDb()
  await db
    .collection(WORKSPACE_ACCESS)
    .doc(uid)
    .set(
      {
        email,
        active,
        expiresAtMs: toExpiresAtMs(expirationDateIso),
      },
      { merge: true }
    )
}

async function fetchCustomersDataFromFirestore(): Promise<CustomersPageData> {
  const db = getAdminDb()

  const [accountsSnap, purchasesSnap, midtransSnap] = await Promise.all([
    db
      .collection(BILLING_ACCOUNTS)
      .select(
        "uid",
        "email",
        "buyerName",
        "whatsapp",
        "statusAccount",
        "planId",
        "accessDays",
        "purchaseDate",
        "purchasedAt",
        "expirationDate",
        "ref",
        "devices",
        "adminNotes",
        "adminNotesMeta",
        "updatedAt"
      )
      .get(),
    db
      .collection(BILLING_PURCHASES)
      .select("ref", "email", "name", "amount", "source", "purchasedAt", "createdAt")
      .get(),
    db
      .collection(MIDTRANS_ORDERS)
      .where("state", "==", "paid")
      .select("orderId", "email", "amount", "purchasedAt", "createdAt")
      .get(),
  ])

  const purchaseByRef = new Map<string, BillingPurchaseDoc>()
  const purchaseByEmail = new Map<string, BillingPurchaseDoc>()

  for (const doc of purchasesSnap.docs) {
    const data = doc.data() as BillingPurchaseDoc
    purchaseByRef.set(doc.id, { ...data, ref: data.ref || doc.id })
    if (data.email) {
      const key = data.email.trim().toLowerCase()
      const existing = purchaseByEmail.get(key)
      if (
        !existing ||
        (data.purchasedAt ?? "") > (existing.purchasedAt ?? "")
      ) {
        purchaseByEmail.set(key, { ...data, ref: data.ref || doc.id })
      }
    }
  }

  const midtransByEmail = new Map<string, MidtransOrderDoc>()
  for (const doc of midtransSnap.docs) {
    const data = doc.data() as MidtransOrderDoc
    if (!data.email) continue
    const key = data.email.trim().toLowerCase()
    const existing = midtransByEmail.get(key)
    if (
      !existing ||
      (data.purchasedAt ?? data.createdAt ?? "") >
        (existing.purchasedAt ?? existing.createdAt ?? "")
    ) {
      midtransByEmail.set(key, { ...data, orderId: data.orderId || doc.id })
    }
  }

  const customers = accountsSnap.docs.map((doc) => {
    const data = doc.data() as BillingAccountDoc
    const emailKey = (data.email ?? "").trim().toLowerCase()
    const purchase =
      (data.ref ? purchaseByRef.get(data.ref) : undefined) ??
      purchaseByEmail.get(emailKey)
    const midtrans = midtransByEmail.get(emailKey)

    return mapBillingAccountToCustomer(doc.id, data, purchase, midtrans)
  })

  customers.sort((a, b) => b.updatedAtIso.localeCompare(a.updatedAtIso))

  return {
    customers,
    stats: computeOverviewStats(customers),
  }
}

export const getCustomersData = unstable_cache(
  fetchCustomersDataFromFirestore,
  ["customers-data"],
  {
    tags: ["customers-data"],
    revalidate: 60,
  }
)

export async function extendCustomerLicense(
  accountId: string,
  days: number
): Promise<ActionResult> {
  if (!accountId || days <= 0) {
    return { success: false, message: "Parameter perpanjangan tidak valid." }
  }

  const db = getAdminDb()
  const ref = db.collection(BILLING_ACCOUNTS).doc(accountId)
  const snap = await ref.get()

  if (!snap.exists) {
    return { success: false, message: "Akun pelanggan tidak ditemukan." }
  }

  const before = snap.data() as BillingAccountDoc
  const nextExpiration = addDaysToIsoDate(before.expirationDate, days)
  const nextRevision = (before.revision ?? 0) + 1
  const nextGrantVersion = (before.workspaceGrantVersion ?? 0) + 1
  const nowIso = new Date().toISOString()

  const planId =
    days >= 360
      ? "yearly"
      : days >= 170
        ? "semiannual"
        : before.planId || "monthly"

  const patch = {
    expirationDate: nextExpiration,
    statusAccount: "Active",
    accessDays: days,
    planId,
    revision: nextRevision,
    workspaceGrantVersion: nextGrantVersion,
    updatedAt: nowIso,
  }

  await ref.update(patch)
  await syncWorkspaceAccess(before.uid, before.email ?? "", true, nextExpiration)
  await writeAdminAudit(
    before.email ?? "",
    before as Record<string, unknown>,
    { ...before, ...patch },
    "au-toolkit-admin:extend"
  )

  return {
    success: true,
    message: `Lisensi diperpanjang ${days} hari hingga ${nextExpiration}.`,
  }
}

export async function unlinkCustomerDevice(
  accountId: string,
  slot: string
): Promise<ActionResult> {
  if (!accountId || !slot) {
    return { success: false, message: "Slot perangkat tidak valid." }
  }

  const db = getAdminDb()
  const ref = db.collection(BILLING_ACCOUNTS).doc(accountId)
  const snap = await ref.get()

  if (!snap.exists) {
    return { success: false, message: "Akun pelanggan tidak ditemukan." }
  }

  const before = snap.data() as BillingAccountDoc
  const nowIso = new Date().toISOString()
  const nextDevices = { ...(before.devices ?? {}), [slot]: null }
  const nextRevision = (before.revision ?? 0) + 1

  const patch = {
    devices: nextDevices,
    revision: nextRevision,
    updatedAt: nowIso,
  }

  await ref.update(patch)
  await writeAdminAudit(
    before.email ?? "",
    before as Record<string, unknown>,
    { ...before, ...patch },
    "au-toolkit-admin:unlink-device"
  )

  return {
    success: true,
    message: `Perangkat (${slot}) berhasil di-unlink.`,
  }
}

export async function resetAllCustomerDevices(
  accountId: string
): Promise<ActionResult> {
  if (!accountId) {
    return { success: false, message: "ID pelanggan tidak valid." }
  }

  const db = getAdminDb()
  const ref = db.collection(BILLING_ACCOUNTS).doc(accountId)
  const snap = await ref.get()

  if (!snap.exists) {
    return { success: false, message: "Akun pelanggan tidak ditemukan." }
  }

  const before = snap.data() as BillingAccountDoc
  const nowIso = new Date().toISOString()
  const nextRevision = (before.revision ?? 0) + 1
  const patch = {
    devices: { desktop: null, mobile: null },
    revision: nextRevision,
    updatedAt: nowIso,
  }

  await ref.update(patch)
  await writeAdminAudit(
    before.email ?? "",
    before as Record<string, unknown>,
    { ...before, ...patch },
    "au-toolkit-admin:reset-hwid"
  )

  return {
    success: true,
    message: "Semua HWID perangkat berhasil direset.",
  }
}

export async function toggleCustomerStatus(
  accountId: string,
  nextStatus: "Active" | "Inactive"
): Promise<ActionResult> {
  if (!accountId) {
    return { success: false, message: "ID pelanggan tidak valid." }
  }

  const db = getAdminDb()
  const ref = db.collection(BILLING_ACCOUNTS).doc(accountId)
  const snap = await ref.get()

  if (!snap.exists) {
    return { success: false, message: "Akun pelanggan tidak ditemukan." }
  }

  const before = snap.data() as BillingAccountDoc
  const nowIso = new Date().toISOString()
  const nextRevision = (before.revision ?? 0) + 1
  const nextGrantVersion = (before.workspaceGrantVersion ?? 0) + 1

  const patch = {
    statusAccount: nextStatus,
    revision: nextRevision,
    workspaceGrantVersion: nextGrantVersion,
    updatedAt: nowIso,
  }

  await ref.update(patch)
  await syncWorkspaceAccess(
    before.uid,
    before.email ?? "",
    nextStatus === "Active",
    before.expirationDate || addDaysToIsoDate(undefined, 30)
  )
  await writeAdminAudit(
    before.email ?? "",
    before as Record<string, unknown>,
    { ...before, ...patch },
    "au-toolkit-admin:toggle-status"
  )

  return {
    success: true,
    message:
      nextStatus === "Active"
        ? "Akun pelanggan berhasil diaktifkan."
        : "Akun pelanggan berhasil dinonaktifkan.",
  }
}

export async function addCustomerNote(
  accountId: string,
  note: string,
  actor = "Tim Support"
): Promise<ActionResult> {
  const cleanNote = note.trim()
  if (!accountId || !cleanNote) {
    return { success: false, message: "Catatan tidak boleh kosong." }
  }

  const db = getAdminDb()
  const ref = db.collection(BILLING_ACCOUNTS).doc(accountId)
  const snap = await ref.get()

  if (!snap.exists) {
    return { success: false, message: "Akun pelanggan tidak ditemukan." }
  }

  const before = snap.data() as BillingAccountDoc
  const now = new Date()
  const dateLabel = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(now)

  const patch = {
    adminNotes: cleanNote,
    adminNotesMeta: `Oleh: ${actor} • ${dateLabel}`,
    updatedAt: now.toISOString(),
  }

  await ref.update(patch)
  await writeAdminAudit(
    before.email ?? "",
    before as Record<string, unknown>,
    { ...before, ...patch },
    "au-toolkit-admin:note"
  )

  return {
    success: true,
    message: "Catatan CS berhasil disimpan.",
  }
}

export async function createCustomer(
  input: CreateCustomerInput
): Promise<ActionResult<{ id: string }>> {
  const email = input.email.trim().toLowerCase()
  if (!email || !email.includes("@")) {
    return { success: false, message: "Format email tidak valid." }
  }

  const db = getAdminDb()
  const auth = getAdminAuth()
  const docId = hashEmail(email)
  const accountRef = db.collection(BILLING_ACCOUNTS).doc(docId)
  const existingSnap = await accountRef.get()

  if (existingSnap.exists) {
    return {
      success: false,
      message: `Pelanggan dengan email ${email} sudah terdaftar.`,
    }
  }

  let uid: string | undefined
  try {
    const authUser = await auth.getUserByEmail(email)
    uid = authUser.uid
  } catch {
    uid = undefined
  }

  const now = new Date()
  const nowIso = now.toISOString()
  const purchaseDate = nowIso.slice(0, 10)
  const expirationDate = addDaysToIsoDate(undefined, input.accessDays)
  const refId = crypto.randomBytes(16).toString("hex")

  const newAccount: BillingAccountDoc = {
    email,
    buyerName: (input.name ?? "").trim(),
    whatsapp: (input.whatsapp ?? "").trim(),
    ...(uid ? { uid } : {}),
    ref: refId,
    planId: input.planId,
    accessDays: input.accessDays,
    statusAccount: "Active",
    purchaseDate,
    purchasedAt: nowIso,
    expirationDate,
    devices: { desktop: null, mobile: null },
    revision: 1,
    workspaceGrantVersion: 1,
    adminNotes: (input.notes ?? "").trim(),
    adminNotesMeta: input.notes?.trim()
      ? `Oleh: Admin • ${purchaseDate}`
      : "",
    updatedAt: nowIso,
  }

  await accountRef.set(newAccount)

  if (input.paymentAmount && input.paymentAmount > 0) {
    await db
      .collection(BILLING_PURCHASES)
      .doc(refId)
      .set({
        ref: refId,
        email,
        name: (input.name ?? "").trim(),
        amount: input.paymentAmount,
        currency: "IDR",
        planId: input.planId,
        accessDays: input.accessDays,
        productId: `manual-${input.planId}`,
        orderStatus: "SUCCESS",
        source: input.paymentMethod || "manual-admin",
        purchasedAt: nowIso,
        createdAt: nowIso,
      })
  }

  await syncWorkspaceAccess(uid, email, true, expirationDate)
  await writeAdminAudit(
    email,
    null,
    newAccount as Record<string, unknown>,
    "au-toolkit-admin:create"
  )

  return {
    success: true,
    message: `Pelanggan ${email} berhasil ditambahkan.`,
    data: { id: docId },
  }
}
