"use client"

import {
  BadgeCheckIcon,
  CreditCardIcon,
  ExternalLinkIcon,
  IdCardIcon,
  KeyRoundIcon,
  LaptopIcon,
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
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet"
import type { Customer, CustomerStatus } from "../../data/customers-data"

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

  return (
    <span className="inline-flex items-center gap-1 rounded border border-border bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
      <span className="size-1.5 rounded-full bg-muted-foreground" />
      Expired
    </span>
  )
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
  if (!customer) {
    return null
  }

  const availableSlots = Math.max(0, customer.devicesMax - customer.devicesUsed)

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
            <Button
              variant="ghost"
              size="icon-sm"
              title="Buka di tab baru"
              aria-label="Buka di tab baru"
            >
              <ExternalLinkIcon className="size-4 text-muted-foreground" />
            </Button>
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
            <div className="flex items-center gap-2.5">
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
                <p className="font-mono text-[11px] text-muted-foreground">
                  {customer.uid}
                </p>
              </div>
            </div>
            <StatusBadge status={customer.status} />
          </div>

          <div className="mt-4 flex flex-col gap-2">
            <Button className="w-full" size="sm">
              <RefreshCwIcon className="size-4" />
              Perpanjang Akses Lisensi
            </Button>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" size="sm">
                <MonitorOffIcon className="size-3.5 text-muted-foreground" />
                <span className="truncate">Reset HWID</span>
              </Button>
              <Button variant="outline" size="sm">
                <MessageSquareIcon className="size-3.5 text-muted-foreground" />
                <span className="truncate">Kirim WA</span>
              </Button>
            </div>
            <div className="flex items-center justify-between border-t pt-2">
              <button
                type="button"
                className="flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
              >
                <UserIcon className="size-3.5" />
                Lihat Profil Lengkap
              </button>
              <button
                type="button"
                className="flex items-center gap-1 text-[11px] font-semibold text-destructive hover:underline"
              >
                <KeyRoundIcon className="size-3.5" />
                Nonaktifkan Akun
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
              <span className="rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400">
                Terverifikasi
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
                <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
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
                  key={device.hwid}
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
                    className="shrink-0 text-[10px] font-semibold text-destructive hover:underline"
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
                Lunas
              </span>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">No. Invoice:</span>
                <span className="font-mono font-semibold text-foreground">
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
                className="text-[10px] font-semibold text-primary hover:underline"
              >
                + Tambah
              </button>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {customer.notes}
            </p>
            <p className="pt-1 font-mono text-[10px] text-muted-foreground">
              {customer.notesMeta}
            </p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
