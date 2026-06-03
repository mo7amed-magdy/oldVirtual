"use client"

import {
  createClientWithDetails,
  deleteClient,
  updateClient,
  updateClientWithDetails,
} from "@/lib/api"
import type { Client, ClientFormData, ClientStatus } from "../types"
import type { ClientSaveMeta } from "../modals/client-modal"
import { exportClientsToExcel } from "../utils"

interface UseClientMutationsProps {
  clients: Client[]
  setClients: (value: Client[] | ((prev: Client[]) => Client[])) => void
  setPageError: (msg: string | null) => void
  setActionBusy: (busy: boolean) => void
  setDeleteConfirmId: (id: string | null) => void
  exportRows: Client[]
  tab: ClientStatus
  search: string
}

export function useClientMutations({
  clients,
  setClients,
  setPageError,
  setActionBusy,
  setDeleteConfirmId,
  exportRows,
  tab,
  search,
}: UseClientMutationsProps) {

  async function saveClient(data: ClientFormData, meta: ClientSaveMeta) {
    setPageError(null)
    if (meta.mode === "edit" && meta.clientId) {
      const updated = await updateClientWithDetails(meta.clientId, data, {
        budgetId: meta.budgetId,
        invoicingId: meta.invoicingId,
      })
      setClients((prev) => prev.map((client) => (client.id === updated.id ? (updated as unknown as Client) : client)))
      return
    }
    const created = await createClientWithDetails(data)
    setClients((prev) => [...prev, created as unknown as Client])
  }

  async function archiveClient(id: string) {
    setPageError(null)
    setActionBusy(true)
    try {
      const current = clients.find((c) => c.id === id)
      const nextStatus = current?.status === "active" ? "archived" : "active"
      await updateClient(id, { status: nextStatus })
      setClients((prev) => prev.map((c) => (c.id === id ? { ...c, status: nextStatus } : c)))
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Failed to update client status")
    } finally {
      setActionBusy(false)
    }
  }

  async function deleteClientRow(id: string) {
    setPageError(null)
    setActionBusy(true)
    try {
      await deleteClient(id)
      setClients((prev) => prev.filter((c) => c.id !== id))
      setDeleteConfirmId(null)
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Failed to delete client")
    } finally {
      setActionBusy(false)
    }
  }

  async function handleExportClients() {
    await exportClientsToExcel(exportRows, tab, search)
  }

  return {
    saveClient,
    archiveClient,
    deleteClientRow,
    handleExportClients,
  }
}
