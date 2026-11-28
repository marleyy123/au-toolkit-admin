import { getCustomersData } from "@/services/customers/customer-service"
import { AddCustomerDialog } from "./components/addCustomer/add-customer-dialog"
import { CustomerStatsCards } from "./components/overview/customer-stats-cards"
import { CustomersTable } from "./components/tabel/customers-table"

export const dynamic = "force-dynamic"

export default async function Page() {
  const { customers, stats } = await getCustomersData()

  return (
    <div className="mb-20 flex flex-col gap-8">
      <div className="flex w-full flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-col items-start gap-1">
          <h1 className="text-2xl font-semibold">Customers Management</h1>
          <p className="text-sm text-muted-foreground">
            Kelola langganan lisensi aplikasi, status akses akun, masa aktif,
            dan aktivasi perangkat pelanggan AU Toolkit.
          </p>
        </div>
        <AddCustomerDialog />
      </div>

      <CustomerStatsCards stats={stats} />

      <CustomersTable initialCustomers={customers} />
    </div>
  )
}
