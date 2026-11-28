export type CustomerPlan = "Bulanan" | "6 Bulan" | "Tahunan" | "Tester"
export type CustomerPlanId = "monthly" | "semiannual" | "yearly" | "tester"
export type CustomerStatus = "Active" | "Expiring" | "Expired" | "Inactive"

export interface CustomerDevice {
  slot: string
  name: string
  label: string
  hwid: string
  lastLoginAt: string | null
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
  planId: CustomerPlanId
  planDetail: string
  status: CustomerStatus
  rawStatusAccount: string
  expirationDate: string
  expirationIso: string
  expirationNote: string
  daysRemaining: number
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
  updatedAtIso: string
}

export interface CustomerOverviewStats {
  total: number
  active: number
  expiringSoon: number
  expired: number
  inactive: number
}

export interface CustomersPageData {
  customers: Customer[]
  stats: CustomerOverviewStats
}

export interface ActionResult<T = void> {
  success: boolean
  message: string
  data?: T
}

export interface CreateCustomerInput {
  email: string
  name?: string
  whatsapp?: string
  planId: CustomerPlanId
  accessDays: number
  paymentAmount?: number
  paymentMethod?: string
  notes?: string
}
