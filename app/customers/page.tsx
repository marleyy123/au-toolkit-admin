import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlarmClock, BellRingIcon, CircleCheck, ClockAlertIcon, ShieldCheck, UserExclamationPointIcon, UserGroup, UserPlus } from "lucide-react";
import { CustomersTable } from "./components/tabel/customers-table";

export default function Page() {
    return (
        <div className="flex flex-col gap-8 mb-20">
            <div className="flex flex-row w-full justify-between items-center">
                <div className="flex flex-col gap-1 items-start">
                    <h1 className="text-2xl font-semibold">Customers Management</h1>
                    <p className="text-sm">Kelola langganan lisensi aplikasi, status akses akun, masa aktif, dan aktivasi perangkat pelanggan AU Toolkit.</p>
                </div>
                <Button variant={"default"} size={"lg"}><UserPlus /> Add Customer</Button>
            </div>

            {/* grid overview */}
            <div className="grid grid-cols-4 gap-4">
                <Card className="flex flex-col gap-3 shadow-md p-4">
                    <h2 className="text-md font-semibold text-gray-600">TOTAL CUSTOMERS</h2>
                    <div className="flex flex-row justify-between items-center">
                        <div className="flex flex-row gap-2 items-end">
                            <h1 className="text-3xl font-bold">1,234</h1>
                            <p className="text-green-500 text-md">+12%</p>
                        </div>

                        <div className="h-10 w-10 rounded-md border flex items-center justify-center bg-purple-100 text-purple-600">
                            <UserGroup />
                        </div>
                    </div>
                    <p className="text-sm text-gray-600">Total customers in the system</p>
                </Card>
                <Card className="flex flex-col gap-3 shadow-md p-4">
                    <h2 className="text-md font-semibold text-gray-600">ACTIVE CUSTOMERS</h2>
                    <div className="flex flex-row justify-between items-center">
                        <div className="flex flex-row gap-3 items-end">
                            <h1 className="text-3xl font-bold">1,234</h1>
                            <div className="flex flex-row gap-1 items-center">
                                <CircleCheck size={15} color="green" />

                                <p className="text-green-500 text-md">+12%</p>
                            </div>
                        </div>

                        <div className="h-10 w-10 rounded-md border flex items-center justify-center bg-green-100 text-green-600">
                            <ShieldCheck />
                        </div>
                    </div>
                    <p className="text-sm text-gray-600">Akses aktif Berjalan</p>
                </Card>
                <Card className="flex flex-col gap-3 shadow-md p-4">
                    <h2 className="text-md font-semibold text-gray-600">EXPIRING SOON</h2>
                    <div className="flex flex-row justify-between items-center">
                        <div className="flex flex-row gap-2 items-end">
                            <h1 className="text-3xl font-bold">34</h1>
                            <div className="flex flex-row gap-1 items-center text-yellow-500">
                                <AlarmClock size={15} />

                                <p className="text-yellow-500 text-md">Follow Up</p>
                            </div>
                        </div>

                        <div className="h-10 w-10 rounded-md border flex items-center justify-center bg-yellow-100 text-yellow-600">
                            <BellRingIcon />
                        </div>
                    </div>
                    <p className="text-sm text-gray-600">Perlu Perpanjangan</p>
                </Card>
                <Card className="flex flex-col gap-3 shadow-md p-4">
                    <h2 className="text-md font-semibold text-gray-600">EXPIRED CUSTOMER</h2>
                    <div className="flex flex-row justify-between items-center">
                        <div className="flex flex-row gap-2 items-end">
                            <h1 className="text-3xl font-bold">1,234</h1>
                           <div className="flex flex-row gap-1 items-center text-gray-500">
                                <ClockAlertIcon size={15} />

                                <p className="text-gray-500 text-md">Massa Aktif</p>
                            </div>
                        </div>

                        <div className="h-10 w-10 rounded-md border flex items-center justify-center bg-gray-100 text-gray-600">
                            <UserExclamationPointIcon />
                        </div>
                    </div>
                    <p className="text-sm text-gray-600">Massa Aktif Berakhir</p>
                </Card>
            </div>

            <CustomersTable />
        </div>
    )
}