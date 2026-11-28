import {
  AlarmClock,
  BellRing,
  CircleCheck,
  ClockAlert,
  ShieldCheck,
  Users,
  UserX,
} from "lucide-react"

import { Card } from "@/components/ui/card"
import type { CustomerOverviewStats } from "@/services/customers/types"

export function CustomerStatsCards({
  stats,
}: {
  stats: CustomerOverviewStats
}) {
  const activeRate =
    stats.total > 0 ? Math.round((stats.active / stats.total) * 100) : 0

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card className="flex flex-col gap-3 p-4 shadow-sm">
        <h2 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          TOTAL CUSTOMERS
        </h2>
        <div className="flex flex-row items-center justify-between">
          <div className="flex flex-row items-end gap-2">
            <span className="text-3xl font-bold tabular-nums">
              {stats.total.toLocaleString("id-ID")}
            </span>
          </div>
          <div className="flex size-10 items-center justify-center rounded-md border bg-purple-100 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400">
            <Users className="size-5" />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Total akun lisensi di Firestore
        </p>
      </Card>

      <Card className="flex flex-col gap-3 p-4 shadow-sm">
        <h2 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          ACTIVE CUSTOMERS
        </h2>
        <div className="flex flex-row items-center justify-between">
          <div className="flex flex-row items-end gap-3">
            <span className="text-3xl font-bold tabular-nums">
              {stats.active.toLocaleString("id-ID")}
            </span>
            <div className="flex flex-row items-center gap-1 text-emerald-600 dark:text-emerald-400">
              <CircleCheck className="size-3.5" />
              <span className="text-xs font-semibold">{activeRate}%</span>
            </div>
          </div>
          <div className="flex size-10 items-center justify-center rounded-md border bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
            <ShieldCheck className="size-5" />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">Akses aktif berjalan</p>
      </Card>

      <Card className="flex flex-col gap-3 p-4 shadow-sm">
        <h2 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          EXPIRING SOON
        </h2>
        <div className="flex flex-row items-center justify-between">
          <div className="flex flex-row items-end gap-2">
            <span className="text-3xl font-bold tabular-nums">
              {stats.expiringSoon.toLocaleString("id-ID")}
            </span>
            <div className="flex flex-row items-center gap-1 text-amber-600 dark:text-amber-400">
              <AlarmClock className="size-3.5" />
              <span className="text-xs font-semibold">≤ 7 Hari</span>
            </div>
          </div>
          <div className="flex size-10 items-center justify-center rounded-md border bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
            <BellRing className="size-5" />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Perlu follow up perpanjangan
        </p>
      </Card>

      <Card className="flex flex-col gap-3 p-4 shadow-sm">
        <h2 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          EXPIRED / INACTIVE
        </h2>
        <div className="flex flex-row items-center justify-between">
          <div className="flex flex-row items-end gap-2">
            <span className="text-3xl font-bold tabular-nums">
              {(stats.expired + stats.inactive).toLocaleString("id-ID")}
            </span>
            <div className="flex flex-row items-center gap-1 text-muted-foreground">
              <ClockAlert className="size-3.5" />
              <span className="text-xs">
                {stats.inactive > 0 ? `${stats.inactive} nonaktif` : "Habis"}
              </span>
            </div>
          </div>
          <div className="flex size-10 items-center justify-center rounded-md border bg-muted text-muted-foreground">
            <UserX className="size-5" />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">Masa aktif berakhir</p>
      </Card>
    </div>
  )
}
