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
  RefreshCwIcon,
  SearchIcon,
  SendIcon,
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
import { CustomerInspectorSheet } from "../customerDetail/customer-inspector-sheet"
import {
  CUSTOMERS_DATA,
  type Customer,
  type CustomerPlan,
  type CustomerStatus,
} from "../../data/customers-data"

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

  return (
    <span className="inline-flex items-center gap-1 rounded bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
      <span className="size-1.5 rounded-full bg-muted-foreground" />
      Expired
    </span>
  )
}

export function CustomersTable() {
  const [searchQuery, setSearchQuery] = React.useState("")
  const [planFilter, setPlanFilter] = React.useState<"Semua" | CustomerPlan>(
    "Semua"
  )
  const [statusFilter, setStatusFilter] = React.useState<
    "Semua Status" | CustomerStatus
  >("Semua Status")
  const [rowsPerPage, setRowsPerPage] = React.useState("10")
  const [selectedIds, setSelectedIds] = React.useState<string[]>(["1", "2"])
  const [activeCustomer, setActiveCustomer] = React.useState<Customer | null>(
    null
  )
  const [inspectorOpen, setInspectorOpen] = React.useState(false)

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

  const filteredCustomers = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return CUSTOMERS_DATA.filter((customer) => {
      const matchesQuery =
        !query ||
        customer.name.toLowerCase().includes(query) ||
        customer.email.toLowerCase().includes(query) ||
        customer.uid.toLowerCase().includes(query)

      const matchesPlan =
        planFilter === "Semua" || customer.plan === planFilter

      const matchesStatus =
        statusFilter === "Semua Status" || customer.status === statusFilter

      return matchesQuery && matchesPlan && matchesStatus
    })
  }, [searchQuery, planFilter, statusFilter])

  const allVisibleSelected =
    filteredCustomers.length > 0 &&
    filteredCustomers.every((customer) => selectedIds.includes(customer.id))

  function toggleSelectAll(checked: boolean) {
    if (checked) {
      setSelectedIds(filteredCustomers.map((c) => c.id))
    } else {
      setSelectedIds([])
    }
  }

  function toggleSelectOne(id: string, checked: boolean) {
    setSelectedIds((prev) =>
      checked ? [...prev, id] : prev.filter((item) => item !== id)
    )
  }

  function openInspector(customer: Customer) {
    setActiveCustomer(customer)
    setInspectorOpen(true)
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
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, email, UID..."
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
              onValueChange={(value) =>
                setPlanFilter(value as "Semua" | CustomerPlan)
              }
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
              </SelectContent>
            </Select>

            <Select
              value={statusFilter}
              onValueChange={(value) =>
                setStatusFilter(value as "Semua Status" | CustomerStatus)
              }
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
              }}
            >
              <FilterIcon className="size-3.5 text-muted-foreground" />
              <span>Reset Filter</span>
            </Button>
          </div>
        </div>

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
              <Button variant="outline" size="xs" className="h-8">
                <SendIcon className="size-3.5 text-muted-foreground" />
                <span>WA / Email</span>
              </Button>
              <Button variant="outline" size="xs" className="h-8">
                <RefreshCwIcon className="size-3.5 text-muted-foreground" />
                <span>Perpanjang</span>
              </Button>
              <Button
                variant="outline"
                size="xs"
                className="h-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <KeyRoundIcon className="size-3.5" />
                <span>Nonaktif</span>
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
                    aria-label="Pilih semua pelanggan"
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
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-10 text-center text-sm text-muted-foreground"
                  >
                    Tidak ada pelanggan yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => {
                  const isChecked = selectedIds.includes(customer.id)
                  const isInspected =
                    inspectorOpen && activeCustomer?.id === customer.id
                  const devicePercent = Math.round(
                    (customer.devicesUsed / customer.devicesMax) * 100
                  )

                  return (
                    <tr
                      key={customer.id}
                      onClick={() => openInspector(customer)}
                      className={`group cursor-pointer transition-colors ${isInspected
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
                        <span className="rounded border bg-muted px-1.5 py-0.5 font-mono text-[11px] font-semibold text-foreground">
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
                            className={`text-xs font-medium ${customer.status === "Expiring"
                                ? "font-semibold text-amber-600 dark:text-amber-400"
                                : customer.status === "Expired"
                                  ? "text-muted-foreground"
                                  : "text-foreground"
                              }`}
                          >
                            {customer.expirationDate}
                          </span>
                          <span
                            className={`font-mono text-[10px] ${customer.status === "Expiring"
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
                              className={`h-full rounded-full ${customer.status === "Expiring"
                                  ? "bg-amber-500"
                                  : customer.status === "Expired"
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
                1-{filteredCustomers.length}
              </strong>{" "}
              dari{" "}
              <strong className="font-semibold text-foreground">1.842</strong>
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
            <Button variant="ghost" size="icon-sm" disabled>
              <ChevronsLeftIcon className="size-4" />
            </Button>
            <Button variant="ghost" size="icon-sm" disabled>
              <ChevronLeftIcon className="size-4" />
            </Button>
            <div className="flex items-center gap-1 px-1">
              <Button size="icon-xs" className="size-7 text-xs font-semibold">
                1
              </Button>
              <Button variant="ghost" size="icon-xs" className="size-7 text-xs">
                2
              </Button>
              <Button variant="ghost" size="icon-xs" className="size-7 text-xs">
                3
              </Button>
              <span className="px-1 text-xs text-muted-foreground">...</span>
              <Button variant="ghost" size="icon-xs" className="size-7 text-xs">
                185
              </Button>
            </div>
            <Button variant="ghost" size="icon-sm">
              <ChevronRightIcon className="size-4" />
            </Button>
            <Button variant="ghost" size="icon-sm">
              <ChevronsRightIcon className="size-4" />
            </Button>
          </div>
        </div>
      </Card>

      <CustomerInspectorSheet
        customer={activeCustomer}
        open={inspectorOpen}
        onOpenChange={setInspectorOpen}
      />
    </div>
  )
}
