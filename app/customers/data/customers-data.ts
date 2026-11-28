export type CustomerPlan = "Tahunan" | "6 Bulan" | "Bulanan"
export type CustomerStatus = "Active" | "Expiring" | "Expired"

export interface CustomerDevice {
  name: string
  label: string
  hwid: string
}

export interface Customer {
  id: string
  uid: string
  initials: string
  name: string
  email: string
  whatsapp: string
  verified: boolean
  plan: CustomerPlan
  planDetail: string
  status: CustomerStatus
  expirationDate: string
  expirationNote: string
  devicesUsed: number
  devicesMax: number
  devices: CustomerDevice[]
  paymentAmount: string
  paymentMethod: string
  invoiceNumber: string
  transactionDate: string
  registeredSince: string
  autoRenewal: string
  notes: string
  notesMeta: string
}

export const CUSTOMERS_DATA: Customer[] = [
  {
    id: "1",
    uid: "UID-74921",
    initials: "DS",
    name: "Dimas Setiawan",
    email: "dimas.setiawan@gmail.com",
    whatsapp: "0812-8821-9920",
    verified: true,
    plan: "Tahunan",
    planDetail: "AU Toolkit Pro (1 Tahun)",
    status: "Active",
    expirationDate: "18 Des 2025",
    expirationNote: "312 hari sisa",
    devicesUsed: 2,
    devicesMax: 3,
    devices: [
      { name: "Windows 11 PC", label: "Utama", hwid: "HWID-4428A-99B1" },
      { name: "Samsung Tab S8", label: "Mobile", hwid: "HWID-AND-9912X" },
    ],
    paymentAmount: "Rp 1.350.000",
    paymentMethod: "BCA VA",
    invoiceNumber: "INV-2024-1102",
    transactionDate: "18 Des 2024, 14:22 WIB",
    registeredSince: "18 Des 2023",
    autoRenewal: "Aktif (Midtrans • BCA)",
    notes:
      "Pelanggan meminta konfirmasi aktivasi manual via CS WhatsApp. Perangkat kedua didaftarkan 10 Okt 2024. Lisensi berfungsi normal tanpa kendala aktivasi.",
    notesMeta: "Oleh: Sarah Lin • 18 Des 2024",
  },
  {
    id: "2",
    uid: "UID-88219",
    initials: "AR",
    name: "Anisa Rahmawati",
    email: "anisa.rahma@outlook.com",
    whatsapp: "0813-4412-7780",
    verified: false,
    plan: "6 Bulan",
    planDetail: "AU Toolkit Pro (6 Bulan)",
    status: "Active",
    expirationDate: "12 Mei 2025",
    expirationNote: "92 hari sisa",
    devicesUsed: 1,
    devicesMax: 2,
    devices: [
      { name: "MacBook Pro M2", label: "Utama", hwid: "HWID-MAC-7731K" },
    ],
    paymentAmount: "Rp 750.000",
    paymentMethod: "QRIS",
    invoiceNumber: "INV-2024-1189",
    transactionDate: "12 Nov 2024, 09:45 WIB",
    registeredSince: "12 Mei 2024",
    autoRenewal: "Nonaktif",
    notes: "Pembayaran otomatis terverifikasi via QRIS.",
    notesMeta: "Oleh: System • 12 Nov 2024",
  },
  {
    id: "3",
    uid: "UID-65120",
    initials: "KW",
    name: "Kevin Wijaya",
    email: "kevin.wjy@yahoo.com",
    whatsapp: "0857-9901-3342",
    verified: false,
    plan: "Bulanan",
    planDetail: "AU Toolkit Pro (1 Bulan)",
    status: "Expiring",
    expirationDate: "16 Feb 2025",
    expirationNote: "3 hari lagi",
    devicesUsed: 1,
    devicesMax: 1,
    devices: [
      { name: "Asus ROG Zephyrus", label: "Utama", hwid: "HWID-WIN-5502B" },
    ],
    paymentAmount: "Rp 150.000",
    paymentMethod: "Mandiri VA",
    invoiceNumber: "INV-2025-0114",
    transactionDate: "16 Jan 2025, 19:10 WIB",
    registeredSince: "16 Jan 2025",
    autoRenewal: "Nonaktif",
    notes: "Perlu dikirim pengingat perpanjangan via WhatsApp H-3.",
    notesMeta: "Oleh: Sarah Lin • 13 Feb 2025",
  },
  {
    id: "4",
    uid: "UID-91044",
    initials: "FH",
    name: "Fajar Hidayat",
    email: "fajar.hidayat@techcorp.id",
    whatsapp: "0811-2098-4455",
    verified: true,
    plan: "Tahunan",
    planDetail: "AU Toolkit Pro (1 Tahun)",
    status: "Active",
    expirationDate: "04 Okt 2025",
    expirationNote: "238 hari sisa",
    devicesUsed: 3,
    devicesMax: 3,
    devices: [
      { name: "Workstation Office", label: "Utama", hwid: "HWID-WIN-9104A" },
      { name: "ThinkPad X1", label: "Laptop", hwid: "HWID-WIN-9104B" },
      { name: "iPad Pro", label: "Tablet", hwid: "HWID-IOS-9104C" },
    ],
    paymentAmount: "Rp 1.350.000",
    paymentMethod: "GoPay",
    invoiceNumber: "INV-2024-0942",
    transactionDate: "04 Okt 2024, 11:05 WIB",
    registeredSince: "04 Okt 2023",
    autoRenewal: "Aktif (GoPay)",
    notes: "Akun corporate dengan 3 slot perangkat terpakai penuh.",
    notesMeta: "Oleh: Sarah Lin • 04 Okt 2024",
  },
  {
    id: "5",
    uid: "UID-44012",
    initials: "MS",
    name: "Maya Safitri",
    email: "maya.safitri89@gmail.com",
    whatsapp: "0821-6677-1123",
    verified: false,
    plan: "Bulanan",
    planDetail: "AU Toolkit Pro (1 Bulan)",
    status: "Expired",
    expirationDate: "28 Jan 2025",
    expirationNote: "Habis 16 hari",
    devicesUsed: 0,
    devicesMax: 1,
    devices: [],
    paymentAmount: "Rp 150.000",
    paymentMethod: "Expired",
    invoiceNumber: "INV-2024-1290",
    transactionDate: "28 Des 2024, 08:15 WIB",
    registeredSince: "28 Des 2024",
    autoRenewal: "Nonaktif",
    notes: "Masa aktif telah habis. Belum ada transaksi perpanjangan.",
    notesMeta: "Oleh: System • 29 Jan 2025",
  },
  {
    id: "6",
    uid: "UID-30198",
    initials: "HG",
    name: "Hendra Gunawan",
    email: "hendra.gunawan@studiofx.net",
    whatsapp: "0818-7733-5590",
    verified: true,
    plan: "6 Bulan",
    planDetail: "AU Toolkit Pro (6 Bulan)",
    status: "Active",
    expirationDate: "15 Jul 2025",
    expirationNote: "156 hari sisa",
    devicesUsed: 2,
    devicesMax: 2,
    devices: [
      { name: "Desktop Studio", label: "Utama", hwid: "HWID-WIN-3019A" },
      { name: "MacBook Air", label: "Laptop", hwid: "HWID-MAC-3019B" },
    ],
    paymentAmount: "Rp 750.000",
    paymentMethod: "BCA VA",
    invoiceNumber: "INV-2025-0088",
    transactionDate: "15 Jan 2025, 16:40 WIB",
    registeredSince: "15 Jul 2024",
    autoRenewal: "Aktif (Midtrans • BCA)",
    notes: "Pelanggan repeat order kedua kalinya.",
    notesMeta: "Oleh: Sarah Lin • 15 Jan 2025",
  },
]
