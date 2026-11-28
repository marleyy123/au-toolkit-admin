"use client"

import * as React from "react"
import {
  BadgeCheckIcon,
  CheckIcon,
  CreditCardIcon,
  IdCardIcon,
  KeyRoundIcon,
  LaptopIcon,
  Loader2Icon,
  MessageSquareIcon,
  MonitorOffIcon,
  PlusCircleIcon,
  ReceiptTextIcon,
  RefreshCwIcon,
  StickyNoteIcon,
  UserIcon,
  XIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  extendLicenseAction,
  resetHwidAction,
  saveCustomerNoteAction,
  toggleStatusAction,
  unlinkDeviceAction,
} from "@/app/customers/actions"
import type { Customer, CustomerStatus } from "@/services/customers/types"

function StatusBadge({ status }: { status: CustomerStatus }) {
  if (status === "Active") {
    return (
      <span className="inline-flex items-center gap-1 rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400">
        <span className="size-1.5 rounded-full bg-emerald-500" />
        Active
      </span>
    )
  }

  if (status === "Expiring") {
    return (
      <span className="inline-flex items-center gap-1 rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-400">
        <span className="size-1.5 rounded-full bg-amber-500" />
        Expiring
      </span>
    )
  }

  if (status === "Inactive") {
    return (
      <span className="inline-flex items-center gap-1 rounded border border-destructive/30 bg-destructive/10 px-2 py-0.5 text-[11px] font-semibold text-destructive">
        <span className="size-1.5 rounded-full bg-destructive" />
        Inactive
      </span>
    )
  }

  return (
    <span className="inline-flex items-center gap-1 rounded border border-border bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
      <span className="size-1.5 rounded-full bg-muted-foreground" />
      Expired
    </span>
  )
}

function buildWhatsAppUrl(rawPhone: string): string | null {
  const digits = rawPhone.replace(/\D/g, "")
  if (!digits) return null
  const normalized = digits.startsWith("0") ? `62${digits.slice(1)}` : digits
  return `https://wa.me/${normalized}`
}

export function CustomerInspectorSheet({
  customer,
  open,
  onOpenChange,
}: {
  customer: Customer | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [isPending, startTransition] = React.useTransition()
  const [showExtendPicker, setShowExtendPicker] = React.useState(false)
  const [customDays, setCustomDays] = React.useState("")
  const [editingNote, setEditingNote] = React.useState(false)
  const [noteDraft, setNoteDraft] = React.useState(
    customer?.notes &&
      customer.notes !==
        "Belum ada catatan internal dari tim support untuk pelanggan ini."
      ? customer.notes
      : ""
  )
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error"
    text: string
  } | null>(null)

  if (!customer) {
    return null
  }

  const availableSlots = Math.max(0, customer.devicesMax - customer.devicesUsed)
  const waUrl = buildWhatsAppUrl(customer.whatsapp)
  const isInactive = customer.status === "Inactive"

  function runAction(fn: () => Promise<{ success: boolean; message: string }>) {
    setFeedback(null)
    startTransition(async () => {
      const res = await fn()
      setFeedback({
        type: res.success ? "success" : "error",
        text: res.message,
      })
    })
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="flex w-full flex-col gap-0 p-0 sm:max-w-105"
      >
        <div className="flex items-center justify-between border-b bg-muted/40 p-4">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <IdCardIcon className="size-4" />
            </div>
            <div>
              <SheetTitle className="text-sm font-semibold leading-tight">
                Detail Pelanggan
              </SheetTitle>
              <SheetDescription className="text-xs">
                Live Inspector Lisensi
              </SheetDescription>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <SheetClose asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                title="Tutup Panel"
                aria-label="Tutup Panel"
              >
                <XIcon className="size-4 text-muted-foreground" />
              </Button>
            </SheetClose>
          </div>
        </div>

        <div className="border-b bg-card p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground shadow-xs">
                {customer.initials}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="truncate text-sm font-semibold text-foreground">
                    {customer.name}
                  </h3>
                  {customer.verified && (
                    <BadgeCheckIcon className="size-3.5 shrink-0 text-primary" />
                  )}
                </div>
                <p className="truncate font-mono text-[11px] text-muted-foreground">
                  {customer.uid}
                </p>
              </div>
            </div>
            <StatusBadge status={customer.status} />
          </div>

          {feedback && (
            <div
              className={`mt-3 rounded-md border px-2.5 py-1.5 text-xs ${
                feedback.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                  : "border-destructive/30 bg-destructive/10 text-destructive"
              }`}
            >
              {feedback.text}
            </div>
          )}

          <div className="mt-4 flex flex-col gap-2">
            <Button
              className="w-full"
              size="sm"
              disabled={isPending}
              onClick={() => setShowExtendPicker((v) => !v)}
            >
              {isPending ? (
                <Loader2Icon className="size-4 animate-spin" />
              ) : (
                <RefreshCwIcon className="size-4" />
              )}
              <span>Perpanjang Akses Lisensi</span>
            </Button>

            {showExtendPicker && (
              <div className="space-y-2 rounded-md border bg-muted/40 p-2">
                <div className="grid grid-cols-4 gap-1.5">
                  {[30, 90, 180, 365].map((days) => (
                    <Button
                      key={days}
                      type="button"
                      size="xs"
                      variant="outline"
                      disabled={isPending}
                      onClick={() => {
                        setShowExtendPicker(false)
                        runAction(() => extendLicenseAction(customer.id, days))
                      }}
                    >
                      +{days}h
                    </Button>
                  ))}
                </div>
                <form
                  className="flex items-center gap-1.5"
                  onSubmit={(e) => {
                    e.preventDefault()
                    const parsed = Number(customDays)
                    if (!Number.isInteger(parsed) || parsed <= 0) {
                      setFeedback({
                        type: "error",
                        text: "Masukkan jumlah hari custom yang valid (minimal 1 hari).",
                      })
                      return
                    }
                    setShowExtendPicker(false)
                    setCustomDays("")
                    runAction(() => extendLicenseAction(customer.id, parsed))
                  }}
                >
                  <Input
                    type="number"
                    min={1}
                    max={3650}
                    value={customDays}
                    onChange={(e) => setCustomDays(e.target.value)}
                    placeholder="Custom hari (mis. 7, 14)"
                    className="h-7 bg-background text-xs"
                    disabled={isPending}
                  />
                  <Button
                    type="submit"
                    size="xs"
                    disabled={isPending || !customDays.trim()}
                  >
                    Terapkan
                  </Button>
                </form>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={isPending || customer.devicesUsed === 0}
                onClick={() => runAction(() => resetHwidAction(customer.id))}
              >
                <MonitorOffIcon className="size-3.5 text-muted-foreground" />
                <span className="truncate">Reset HWID</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (waUrl) {
                    window.open(waUrl, "_blank", "noopener,noreferrer")
                  } else {
                    setFeedback({
                      type: "error",
                      text: "Nomor WhatsApp belum tercatat untuk pelanggan ini.",
                    })
                  }
                }}
              >
                <MessageSquareIcon className="size-3.5 text-muted-foreground" />
                <span className="truncate">Kirim WA</span>
              </Button>
            </div>

            <div className="flex items-center justify-between border-t pt-2">
              <span className="font-mono text-[10px] text-muted-foreground">
                Doc: {customer.id.slice(0, 12)}...
              </span>
              <button
                type="button"
                disabled={isPending}
                onClick={() =>
                  runAction(() =>
                    toggleStatusAction(
                      customer.id,
                      isInactive ? "Active" : "Inactive"
                    )
                  )
                }
                className={`flex items-center gap-1 text-[11px] font-semibold hover:underline disabled:opacity-50 ${
                  isInactive ? "text-emerald-600" : "text-destructive"
                }`}
              >
                <KeyRoundIcon className="size-3.5" />
                {isInactive ? "Aktifkan Akun" : "Nonaktifkan Akun"}
              </button>
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          <div className="space-y-2 rounded-lg border bg-muted/30 p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <UserIcon className="size-4 text-muted-foreground" />
                <span>Ringkasan Akun</span>
              </div>
              <span
                className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
                  customer.verified
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400"
                    : "border-border bg-muted text-muted-foreground"
                }`}
              >
                {customer.verified ? "Terverifikasi" : "Belum Tertaut UID"}
              </span>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Nama:</span>
                <span className="font-medium text-foreground">
                  {customer.name}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Email:</span>
                <span className="max-w-52.2 truncate font-mono text-foreground">
                  {customer.email}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">WhatsApp:</span>
                <span className="font-mono text-foreground">
                  {customer.whatsapp}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Terdaftar Sejak:</span>
                <span className="text-foreground">
                  {customer.registeredSince}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2 rounded-lg border bg-primary/5 p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                <CreditCardIcon className="size-4" />
                <span>Status Langganan</span>
              </div>
              <span className="rounded border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                {customer.plan}
              </span>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Paket Lisensi:</span>
                <span className="font-semibold text-foreground">
                  {customer.planDetail}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">
                  Tanggal Kadaluarsa:
                </span>
                <span className="font-medium text-foreground">
                  {customer.expirationDate}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Sisa Masa Aktif:</span>
                <span
                  className={`font-mono font-semibold ${
                    customer.status === "Active"
                      ? "text-emerald-600 dark:text-emerald-400"
                      : customer.status === "Expiring"
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-muted-foreground"
                  }`}
                >
                  {customer.expirationNote}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Auto-Renewal:</span>
                <span className="font-medium text-foreground">
                  {customer.autoRenewal}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2 rounded-lg border bg-muted/30 p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <LaptopIcon className="size-4 text-muted-foreground" />
                <span>Perangkat Terdaftar</span>
              </div>
              <span className="font-mono text-xs font-semibold text-muted-foreground">
                {customer.devicesUsed} / {customer.devicesMax} Digunakan
              </span>
            </div>
            <div className="space-y-1.5 text-xs">
              {customer.devices.map((device) => (
                <div
                  key={`${device.slot}-${device.hwid}`}
                  className="flex items-center justify-between rounded border bg-card p-2"
                >
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate font-medium text-foreground">
                        {device.name}
                      </span>
                      <span className="rounded bg-muted px-1 py-0.5 text-[9px] text-muted-foreground">
                        {device.label}
                      </span>
                    </div>
                    <p className="truncate font-mono text-[10px] text-muted-foreground">
                      {device.hwid}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      runAction(() =>
                        unlinkDeviceAction(customer.id, device.slot)
                      )
                    }
                    className="shrink-0 text-[10px] font-semibold text-destructive hover:underline disabled:opacity-50"
                  >
                    Unlink
                  </button>
                </div>
              ))}

              {availableSlots > 0 && (
                <div className="flex items-center justify-between rounded border border-dashed bg-background p-2 text-muted-foreground">
                  <span className="text-[11px] italic">
                    Slot {customer.devicesUsed + 1}: Tersedia
                  </span>
                  <PlusCircleIcon className="size-3.5" />
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2 rounded-lg border bg-muted/30 p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <ReceiptTextIcon className="size-4 text-muted-foreground" />
                <span>Riwayat Pembayaran</span>
              </div>
              <span className="rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400">
                {customer.paymentAmount !== "-" ? "Tercatat" : "Manual"}
              </span>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">No. Invoice:</span>
                <span className="max-w-44 truncate font-mono font-semibold text-foreground">
                  {customer.invoiceNumber}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Total Pembayaran:</span>
                <span className="font-mono font-bold text-foreground">
                  {customer.paymentAmount}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Metode:</span>
                <span className="font-medium text-foreground">
                  {customer.paymentMethod}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">
                  Tanggal Transaksi:
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {customer.transactionDate}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5 rounded-lg border bg-primary/5 p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <StickyNoteIcon className="size-4 text-primary" />
                <span>Catatan Internal CS</span>
              </div>
              <button
                type="button"
                onClick={() => setEditingNote((v) => !v)}
                className="text-[10px] font-semibold text-primary hover:underline"
              >
                {editingNote ? "Batal" : "+ Ubah"}
              </button>
            </div>
            {editingNote ? (
              <div className="space-y-2 pt-1">
                <textarea
                  rows={3}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Tulis catatan untuk tim support..."
                  className="w-full rounded-md border bg-background px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-ring"
                />
                <Button
                  type="button"
                  size="xs"
                  disabled={isPending || !noteDraft.trim()}
                  onClick={() => {
                    setEditingNote(false)
                    runAction(() =>
                      saveCustomerNoteAction(customer.id, noteDraft)
                    )
                  }}
                >
                  <CheckIcon className="size-3.5" />
                  <span>Simpan Catatan</span>
                </Button>
              </div>
            ) : (
              <>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {customer.notes}
                </p>
                <p className="pt-1 font-mono text-[10px] text-muted-foreground">
                  {customer.notesMeta}
                </p>
              </>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
