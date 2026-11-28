"use server"

import { revalidatePath, updateTag } from "next/cache"

import {
  addCustomerNote,
  createCustomer,
  extendCustomerLicense,
  resetAllCustomerDevices,
  toggleCustomerStatus,
  unlinkCustomerDevice,
} from "@/services/customers/customer-service"
import type {
  ActionResult,
  CreateCustomerInput,
} from "@/services/customers/types"

function refreshCustomerCache() {
  updateTag("customers-data")
  revalidatePath("/customers")
}

export async function refreshCustomersAction(): Promise<void> {
  refreshCustomerCache()
}

export async function extendLicenseAction(
  accountId: string,
  days: number
): Promise<ActionResult> {
  try {
    const result = await extendCustomerLicense(accountId, days)
    if (result.success) refreshCustomerCache()
    return result
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Gagal memperpanjang lisensi.",
    }
  }
}

export async function bulkExtendLicenseAction(
  accountIds: string[],
  days: number
): Promise<ActionResult> {
  if (accountIds.length === 0) {
    return { success: false, message: "Tidak ada pelanggan yang dipilih." }
  }
  try {
    const results = await Promise.all(
      accountIds.map((id) => extendCustomerLicense(id, days))
    )
    const okCount = results.filter((r) => r.success).length
    refreshCustomerCache()
    return {
      success: okCount > 0,
      message: `${okCount} dari ${accountIds.length} pelanggan diperpanjang ${days} hari.`,
    }
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Gagal memperpanjang lisensi massal.",
    }
  }
}

export async function unlinkDeviceAction(
  accountId: string,
  slot: string
): Promise<ActionResult> {
  try {
    const result = await unlinkCustomerDevice(accountId, slot)
    if (result.success) refreshCustomerCache()
    return result
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Gagal unlink perangkat.",
    }
  }
}

export async function resetHwidAction(accountId: string): Promise<ActionResult> {
  try {
    const result = await resetAllCustomerDevices(accountId)
    if (result.success) refreshCustomerCache()
    return result
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Gagal mereset HWID.",
    }
  }
}

export async function toggleStatusAction(
  accountId: string,
  nextStatus: "Active" | "Inactive"
): Promise<ActionResult> {
  try {
    const result = await toggleCustomerStatus(accountId, nextStatus)
    if (result.success) refreshCustomerCache()
    return result
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Gagal mengubah status akun.",
    }
  }
}

export async function bulkToggleStatusAction(
  accountIds: string[],
  nextStatus: "Active" | "Inactive"
): Promise<ActionResult> {
  if (accountIds.length === 0) {
    return { success: false, message: "Tidak ada pelanggan yang dipilih." }
  }
  try {
    const results = await Promise.all(
      accountIds.map((id) => toggleCustomerStatus(id, nextStatus))
    )
    const okCount = results.filter((r) => r.success).length
    refreshCustomerCache()
    return {
      success: okCount > 0,
      message: `${okCount} dari ${accountIds.length} akun diubah menjadi ${nextStatus}.`,
    }
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Gagal mengubah status massal.",
    }
  }
}

export async function saveCustomerNoteAction(
  accountId: string,
  note: string
): Promise<ActionResult> {
  try {
    const result = await addCustomerNote(accountId, note)
    if (result.success) refreshCustomerCache()
    return result
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Gagal menyimpan catatan.",
    }
  }
}

export async function createCustomerAction(
  input: CreateCustomerInput
): Promise<ActionResult<{ id: string }>> {
  try {
    const result = await createCustomer(input)
    if (result.success) refreshCustomerCache()
    return result
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Gagal menambahkan pelanggan.",
    }
  }
}
