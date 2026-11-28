"use client"

import * as React from "react"
import { Loader2Icon, UserPlusIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { createCustomerAction } from "@/app/customers/actions"
import type { CustomerPlanId } from "@/services/customers/types"

const PLAN_DEFAULTS: Record<CustomerPlanId, { days: number; amount: number }> = {
  monthly: { days: 30, amount: 15000 },
  semiannual: { days: 180, amount: 75000 },
  yearly: { days: 365, amount: 180000 },
  tester: { days: 90, amount: 0 },
}

export function AddCustomerDialog() {
  const [open, setOpen] = React.useState(false)
  const [email, setEmail] = React.useState("")
  const [name, setName] = React.useState("")
  const [whatsapp, setWhatsapp] = React.useState("")
  const [planId, setPlanId] = React.useState<CustomerPlanId>("monthly")
  const [accessDays, setAccessDays] = React.useState("30")
  const [paymentAmount, setPaymentAmount] = React.useState("15000")
  const [paymentMethod, setPaymentMethod] = React.useState("manual-admin")
  const [notes, setNotes] = React.useState("")
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null)
  const [isPending, startTransition] = React.useTransition()

  function handlePlanChange(nextPlan: CustomerPlanId) {
    setPlanId(nextPlan)
    const preset = PLAN_DEFAULTS[nextPlan]
    setAccessDays(String(preset.days))
    setPaymentAmount(String(preset.amount))
  }

  function resetForm() {
    setEmail("")
    setName("")
    setWhatsapp("")
    setPlanId("monthly")
    setAccessDays("30")
    setPaymentAmount("15000")
    setPaymentMethod("manual-admin")
    setNotes("")
    setErrorMsg(null)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErrorMsg(null)

    const days = Number(accessDays)
    if (!Number.isFinite(days) || days <= 0) {
      setErrorMsg("Durasi hari harus lebih dari 0.")
      return
    }

    startTransition(async () => {
      const result = await createCustomerAction({
        email,
        name,
        whatsapp,
        planId,
        accessDays: days,
        paymentAmount: Number(paymentAmount) || 0,
        paymentMethod,
        notes,
      })

      if (!result.success) {
        setErrorMsg(result.message)
        return
      }

      resetForm()
      setOpen(false)
    })
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="default" size="lg">
          <UserPlusIcon className="size-4" />
          <span>Add Customer</span>
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="flex w-full flex-col gap-0 p-0 sm:max-w-md"
      >
        <div className="flex items-center justify-between border-b bg-muted/40 p-4">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <UserPlusIcon className="size-4" />
            </div>
            <div>
              <SheetTitle className="text-sm font-semibold leading-tight">
                Tambah Pelanggan Manual
              </SheetTitle>
              <SheetDescription className="text-xs">
                Buat lisensi baru langsung ke Firestore
              </SheetDescription>
            </div>
          </div>
          <SheetClose asChild>
            <Button variant="ghost" size="icon-sm" aria-label="Tutup">
              <XIcon className="size-4 text-muted-foreground" />
            </Button>
          </SheetClose>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col justify-between overflow-y-auto p-4"
        >
          <div className="space-y-4">
            {errorMsg && (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {errorMsg}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                Email Akun <span className="text-destructive">*</span>
              </label>
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="pelanggan@gmail.com"
              />
              <p className="text-[11px] text-muted-foreground">
                UID Firebase Auth akan otomatis ditautkan jika email sudah terdaftar.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Nama Pelanggan
                </label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Opsional"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  WhatsApp
                </label>
                <Input
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="0812..."
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Paket Lisensi
                </label>
                <Select
                  value={planId}
                  onValueChange={(v) => handlePlanChange(v as CustomerPlanId)}
                >
                  <SelectTrigger className="w-full text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">Bulanan (30 Hari)</SelectItem>
                    <SelectItem value="semiannual">6 Bulan (180 Hari)</SelectItem>
                    <SelectItem value="yearly">Tahunan (365 Hari)</SelectItem>
                    <SelectItem value="tester">Tester (90 Hari)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Durasi (Hari)
                </label>
                <Input
                  type="number"
                  min={1}
                  value={accessDays}
                  onChange={(e) => setAccessDays(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Nominal (IDR)
                </label>
                <Input
                  type="number"
                  min={0}
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Sumber / Metode
                </label>
                <Input
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  placeholder="manual-admin"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                Catatan Internal CS
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Aktivasi manual via transfer BCA..."
                className="w-full rounded-md border bg-background px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-2 border-t pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isPending}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2Icon className="size-4 animate-spin" />}
              <span>Simpan Pelanggan</span>
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}
