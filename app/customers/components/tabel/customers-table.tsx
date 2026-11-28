"use client"

import * as React from "react"
import {
  BadgeCheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  CreditCardIcon,
  EyeIcon,
  FilterIcon,
  KeyRoundIcon,
  Loader2Icon,
  RefreshCwIcon,
  SearchIcon,
  ShieldCheckIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  bulkExtendLicenseAction,
  bulkToggleStatusAction,
} from "@/app/customers/actions"
import { CustomerInspectorSheet } from "../customerDetail/customer-inspector-sheet"
import type {
  Customer,
  CustomerPlan,
  CustomerStatus,
} from "@/services/customers/types"

function PlanBadge({ plan }: { plan: CustomerPlan }) {
  if (plan === "Tahunan") {
    return (
      <span className="inline-flex items-center rounded border border-primary/20 bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
        Tahunan
      </span>
    )
  }

  if (plan === "6 Bulan") {
    return (
      <span className="inline-flex items-center rounded bg-secondary px-2 py-0.5 text-[11px] font-semibold text-secondary-foreground">
        6 Bulan
      </span>
    )
  }

  if (plan === "Tester") {
    return (
      <span className="inline-flex items-center rounded border border-purple-200 bg-purple-50 px-2 py-0.5 text-[11px] font-semibold text-purple-700 dark:border-purple-800 dark:bg-purple-950/60 dark:text-purple-300">
        Tester
      </span>
    )
  }

  return (
    <span className="inline-flex items-center rounded bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
      Bulanan
    </span>
  )
}

function StatusBadge({ status }: { status: CustomerStatus }) {
  if (status === "Active") {
    return (
      <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
        <span className="size-1.5 rounded-full bg-emerald-500" />
        Active
      </span>
    )
  }

  if (status === "Expiring") {
    return (
      <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:bg-amber-950/60 dark:text-amber-400">
        <span className="size-1.5 rounded-full bg-amber-500" />
        Expiring
      </span>
    )
  }

  if (status === "Inactive") {
    return (
      <span className="inline-flex items-center gap-1 rounded bg-destructive/10 px-2 py-0.5 text-[11px] font-semibold text-destructive">
        <span className="size-1.5 rounded-full bg-destructive" />
        Inactive
      </span>
    )
  }

  return (
    <span className="inline-flex items-center gap-1 rounded bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
      <span className="size-1.5 rounded-full bg-muted-foreground" />
      Expired
    </span>
  )
}

export function CustomersTable({
  initialCustomers,
}: {
  initialCustomers: Customer[]
}) {
  const [searchQuery, setSearchQuery] = React.useState("")
  const [planFilter, setPlanFilter] = React.useState<"Semua" | CustomerPlan>(
    "Semua"
  )
  const [statusFilter, setStatusFilter] = React.useState<
    "Semua Status" | CustomerStatus
  >("Semua Status")
  const [rowsPerPage, setRowsPerPage] = React.useState("10")
  const [currentPage, setCurrentPage] = React.useState(1)
  const [selectedIds, setSelectedIds] = React.useState<string[]>([])
  const [activeCustomerId, setActiveCustomerId] = React.useState<string | null>(
    null
  )
  const [inspectorOpen, setInspectorOpen] = React.useState(false)
  const [bulkMessage, setBulkMessage] = React.useState<string | null>(null)
  const [isBulkPending, startBulkTransition] = React.useTransition()

  const searchInputRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key === "/") {
        event.preventDefault()
        searchInputRef.current?.focus()
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  const activeCustomer = React.useMemo(
    () =>
      activeCustomerId
        ? (initialCustomers.find((c) => c.id === activeCustomerId) ?? null)
        : null,
    [initialCustomers, activeCustomerId]
  )

  const filteredCustomers = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return initialCustomers.filter((customer) => {
      const matchesQuery =
        !query ||
        customer.name.toLowerCase().includes(query) ||
        customer.email.toLowerCase().includes(query) ||
        customer.uid.toLowerCase().includes(query) ||
        customer.invoiceNumber.toLowerCase().includes(query)

      const matchesPlan =
        planFilter === "Semua" || customer.plan === planFilter

      const matchesStatus =
        statusFilter === "Semua Status" || customer.status === statusFilter

      return matchesQuery && matchesPlan && matchesStatus
    })
  }, [initialCustomers, searchQuery, planFilter, statusFilter])

  const pageSize = Number(rowsPerPage) || 10
  const totalPages = Math.max(1, Math.ceil(filteredCustomers.length / pageSize))
  const safePage = Math.min(currentPage, totalPages)

  const paginatedCustomers = React.useMemo(() => {
    const start = (safePage - 1) * pageSize
    return filteredCustomers.slice(start, start + pageSize)
  }, [filteredCustomers, safePage, pageSize])

  const startItem =
    filteredCustomers.length === 0 ? 0 : (safePage - 1) * pageSize + 1
  const endItem = Math.min(safePage * pageSize, filteredCustomers.length)

  const allVisibleSelected =
    paginatedCustomers.length > 0 &&
    paginatedCustomers.every((customer) => selectedIds.includes(customer.id))

  function toggleSelectAll(checked: boolean) {
    if (checked) {
      const visibleIds = paginatedCustomers.map((c) => c.id)
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])))
    } else {
      const visibleSet = new Set(paginatedCustomers.map((c) => c.id))
      setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)))
    }
  }

  function toggleSelectOne(id: string, checked: boolean) {
    setSelectedIds((prev) =>
      checked ? [...prev, id] : prev.filter((item) => item !== id)
    )
  }

  function openInspector(customer: Customer) {
    setActiveCustomerId(customer.id)
    setInspectorOpen(true)
  }

  function handleBulkExtend() {
    setBulkMessage(null)
    startBulkTransition(async () => {
      const res = await bulkExtendLicenseAction(selectedIds, 30)
      setBulkMessage(res.message)
      if (res.success) setSelectedIds([])
    })
  }

  function handleBulkDeactivate() {
    setBulkMessage(null)
    startBulkTransition(async () => {
      const res = await bulkToggleStatusAction(selectedIds, "Inactive")
      setBulkMessage(res.message)
      if (res.success) setSelectedIds([])
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <Card className="space-y-3 p-4 shadow-sm">
        <div className="flex flex-col justify-between gap-3 xl:flex-row xl:items-center">
          <div className="relative flex-1">
            <SearchIcon className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
            <Input
              ref={searchInputRef}
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setCurrentPage(1)
              }}
              placeholder="Cari nama, email, UID, atau invoice..."
              className="h-9 bg-muted/50 pr-14 pl-9"
            />
            <div className="pointer-events-none absolute top-2 right-2.5 flex items-center gap-1">
              <kbd className="rounded border bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                Ctrl
              </kbd>
              <kbd className="rounded border bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                /
              </kbd>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={planFilter}
              onValueChange={(value) => {
                setPlanFilter(value as "Semua" | CustomerPlan)
                setCurrentPage(1)
              }}
            >
              <SelectTrigger className="h-9 w-auto gap-1.5 bg-muted/50 text-xs shadow-xs">
                <CreditCardIcon className="size-3.5 text-muted-foreground" />
                <span className="font-semibold text-foreground">Paket:</span>
                <SelectValue placeholder="Semua" />
              </SelectTrigger>
              <SelectContent align="start">
                <SelectItem value="Semua">Semua</SelectItem>
                <SelectItem value="Bulanan">Bulanan</SelectItem>
                <SelectItem value="6 Bulan">6 Bulan</SelectItem>
                <SelectItem value="Tahunan">Tahunan</SelectItem>
                <SelectItem value="Tester">Tester</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={statusFilter}
              onValueChange={(value) => {
                setStatusFilter(value as "Semua Status" | CustomerStatus)
                setCurrentPage(1)
              }}
            >
              <SelectTrigger className="h-9 w-auto gap-1.5 bg-muted/50 text-xs shadow-xs">
                <ShieldCheckIcon className="size-3.5 text-muted-foreground" />
                <span className="font-semibold text-foreground">Status:</span>
                <SelectValue placeholder="Semua Status" />
              </SelectTrigger>
              <SelectContent align="start">
                <SelectItem value="Semua Status">Semua Status</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Expiring">Expiring</SelectItem>
                <SelectItem value="Expired">Expired</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              size="sm"
              className="h-9"
              onClick={() => {
                setSearchQuery("")
                setPlanFilter("Semua")
                setStatusFilter("Semua Status")
                setBulkMessage(null)
              }}
            >
              <FilterIcon className="size-3.5 text-muted-foreground" />
              <span>Reset Filter</span>
            </Button>
          </div>
        </div>

        {bulkMessage && (
          <div className="rounded-md border border-primary/20 bg-primary/5 px-3 py-2 text-xs font-medium text-foreground">
            {bulkMessage}
          </div>
        )}

        {selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary/20 bg-primary/5 p-2.5">
            <div className="flex items-center gap-2">
              <span className="flex size-5 items-center justify-center rounded bg-primary font-mono text-[11px] font-bold text-primary-foreground">
                {selectedIds.length}
              </span>
              <span className="text-sm font-semibold text-foreground">
                Dipilih
              </span>
              <span className="hidden text-xs text-muted-foreground sm:inline">
                • Tindakan massal lisensi
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="xs"
                className="h-8"
                disabled={isBulkPending}
                onClick={handleBulkExtend}
              >
                {isBulkPending ? (
                  <Loader2Icon className="size-3.5 animate-spin" />
                ) : (
                  <RefreshCwIcon className="size-3.5 text-muted-foreground" />
                )}
                <span>Perpanjang +30 Hari</span>
              </Button>
              <Button
                variant="outline"
                size="xs"
                className="h-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                disabled={isBulkPending}
                onClick={handleBulkDeactivate}
              >
                <KeyRoundIcon className="size-3.5" />
                <span>Nonaktifkan</span>
              </Button>
            </div>
          </div>
        )}
      </Card>

      <Card className="flex flex-col overflow-hidden p-0 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b bg-muted/50 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase select-none">
                <th className="w-10 py-3 pr-2 pl-4">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={(e) => toggleSelectAll(e.target.checked)}
                    aria-label="Pilih semua pelanggan di halaman ini"
                    className="size-4 cursor-pointer rounded accent-primary"
                  />
                </th>
                <th className="px-3 py-3">Customer</th>
                <th className="px-3 py-3">UID</th>
                <th className="px-3 py-3">Plan</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Expiration</th>
                <th className="px-3 py-3">Devices</th>
                <th className="px-3 py-3 text-right">Payment</th>
                <th className="py-3 pr-4 pl-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 text-xs">
              {paginatedCustomers.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-10 text-center text-sm text-muted-foreground"
                  >
                    Tidak ada pelanggan yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                paginatedCustomers.map((customer) => {
                  const isChecked = selectedIds.includes(customer.id)
                  const isInspected =
                    inspectorOpen && activeCustomer?.id === customer.id
                  const devicePercent = Math.min(
                    100,
                    Math.round((customer.devicesUsed / customer.devicesMax) * 100)
                  )

                  return (
                    <tr
                      key={customer.id}
                      onClick={() => openInspector(customer)}
                      className={`group cursor-pointer transition-colors ${
                        isInspected
                          ? "border-l-2 border-l-primary bg-primary/5 hover:bg-primary/10"
                          : isChecked
                            ? "bg-primary/5 hover:bg-primary/10"
                            : "hover:bg-muted/50"
                      }`}
                    >
                      <td
                        className="py-3 pr-2 pl-4"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) =>
                            toggleSelectOne(customer.id, e.target.checked)
                          }
                          aria-label={`Pilih ${customer.name}`}
                          className="size-4 cursor-pointer rounded accent-primary"
                        />
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex min-w-45 items-center gap-2.5">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground shadow-xs">
                            {customer.initials}
                          </div>
                          <div className="flex min-w-0 flex-col">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate text-sm font-semibold text-foreground">
                                {customer.name}
                              </span>
                              {customer.verified && (
                                <BadgeCheckIcon
                                  className="size-3.5 shrink-0 text-primary"
                                  aria-label="Verified User"
                                />
                              )}
                            </div>
                            <span className="truncate text-xs text-muted-foreground">
                              {customer.email}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <span className="inline-block max-w-28 truncate rounded border bg-muted px-1.5 py-0.5 font-mono text-[11px] font-semibold text-foreground">
                          {customer.uid}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <PlanBadge plan={customer.plan} />
                      </td>
                      <td className="px-3 py-3">
                        <StatusBadge status={customer.status} />
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex flex-col">
                          <span
                            className={`text-xs font-medium ${
                              customer.status === "Expiring"
                                ? "font-semibold text-amber-600 dark:text-amber-400"
                                : customer.status === "Expired" ||
                                    customer.status === "Inactive"
                                  ? "text-muted-foreground"
                                  : "text-foreground"
                            }`}
                          >
                            {customer.expirationDate}
                          </span>
                          <span
                            className={`font-mono text-[10px] ${
                              customer.status === "Expiring"
                                ? "font-medium text-amber-600 dark:text-amber-400"
                                : "text-muted-foreground"
                            }`}
                          >
                            {customer.expirationNote}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex w-28 flex-col gap-1">
                          <div className="flex items-center justify-between font-mono text-[10px]">
                            <span className="font-medium text-foreground">
                              {customer.devicesUsed} / {customer.devicesMax}{" "}
                              Device
                            </span>
                            <span
                              className={
                                customer.status === "Expiring"
                                  ? "font-semibold text-amber-600 dark:text-amber-400"
                                  : "text-muted-foreground"
                              }
                            >
                              {devicePercent}%
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                            <div
                              className={`h-full rounded-full ${
                                customer.status === "Expiring"
                                  ? "bg-amber-500"
                                  : customer.status === "Expired" ||
                                      customer.status === "Inactive"
                                    ? "bg-muted-foreground"
                                    : "bg-primary"
                              }`}
                              style={{ width: `${devicePercent}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right">
                        <div className="flex flex-col items-end">
                          <span className="font-mono text-xs font-semibold text-foreground">
                            {customer.paymentAmount}
                          </span>
                          <span className="text-[10px] text-muted-foreground">
                            {customer.paymentMethod}
                          </span>
                        </div>
                      </td>
                      <td
                        className="py-3 pr-4 pl-2 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Button
                          variant={isInspected ? "default" : "ghost"}
                          size="icon-sm"
                          title="Detail Pelanggan"
                          aria-label={`Detail ${customer.name}`}
                          onClick={() => openInspector(customer)}
                        >
                          <EyeIcon className="size-4" />
                        </Button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t bg-card p-4 sm:flex-row">
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span>
              Menampilkan{" "}
              <strong className="font-semibold text-foreground">
                {startItem}-{endItem}
              </strong>{" "}
              dari{" "}
              <strong className="font-semibold text-foreground">
                {filteredCustomers.length.toLocaleString("id-ID")}
              </strong>
            </span>
            <div className="h-3 w-px bg-border" />
            <div className="flex items-center gap-1.5">
              <span>Baris:</span>
              <Select value={rowsPerPage} onValueChange={setRowsPerPage}>
                <SelectTrigger size="sm" className="h-7 w-17.5 bg-muted/50 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="start">
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="25">25</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon-sm"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage(1)}
              aria-label="Halaman pertama"
            >
              <ChevronsLeftIcon className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              aria-label="Halaman sebelumnya"
            >
              <ChevronLeftIcon className="size-4" />
            </Button>
            <span className="px-2 font-mono text-xs text-muted-foreground">
              Hal <strong className="text-foreground">{safePage}</strong> /{" "}
              {totalPages}
            </span>
            <Button
              variant="ghost"
              size="icon-sm"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              aria-label="Halaman berikutnya"
            >
              <ChevronRightIcon className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage(totalPages)}
              aria-label="Halaman terakhir"
            >
              <ChevronsRightIcon className="size-4" />
            </Button>
          </div>
        </div>
      </Card>

      <CustomerInspectorSheet
        key={activeCustomer?.id ?? "empty"}
        customer={activeCustomer}
        open={inspectorOpen}
        onOpenChange={setInspectorOpen}
      />
    </div>
  )
}
