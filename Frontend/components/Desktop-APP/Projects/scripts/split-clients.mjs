import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, "..")
const src = fs.readFileSync(path.join(root, "client-management.tsx"), "utf8")
const lines = src.split(/\r?\n/)

const modalLines = lines.slice(387, 808)
let modalBody = modalLines.join("\n")
modalBody = modalBody.replace(/^function ClientModal/, "export function ClientModal")
modalBody = modalBody.replace(/Omit<Client, "id" \| "status">/g, "ClientFormData")
modalBody = modalBody.replace(/onSave: \(c: ClientFormData\) => void/g, "onSave: (c: ClientFormData) => void")

const modalHeader = `"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  X,
  ChevronDown,
  ChevronUp,
  MapPin,
  Phone,
  Mail,
  Building2,
  FolderOpen,
  DollarSign,
  FileText,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { Member } from "@/types/people/members"
import { BUDGET_BASES, BUDGET_RESETS, BUDGET_TYPES, MODAL_TABS } from "../constants"
import type { ClientFormData, ModalTab } from "../types"
import { emptyClient } from "../utils"
import { FieldLabel, Input, SelectField, Toggle } from "../../shared/primitives"
import { ClientMemberSelector } from "../selectors/client-member-selector"
import { LineItemsDropdown } from "../selectors/line-items-dropdown"
import { ProjectsSelector } from "../selectors/projects-selector"

`

fs.mkdirSync(path.join(root, "clients", "modals", "client-modal"), { recursive: true })
fs.writeFileSync(path.join(root, "clients", "modals", "client-modal", "index.tsx"), modalHeader + modalBody)

const pageLines = lines.slice(874)
let pageBody = pageLines.join("\n")
pageBody = pageBody.replace(/^export function Clients/, "export function ClientsPage")

const pageHeader = `"use client"

import { useEffect, useMemo, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Search, Upload, Plus, Users, Building2, DollarSign, FileText } from "lucide-react"
import { cn } from "@/lib/utils"
import { createClient, deleteClient, getClients, updateClient } from "@/lib/api"
import { getMembers } from "@/lib/api/members"
import type { Member } from "@/types/people/members"
import { INITIAL_CLIENTS } from "../constants"
import type { Client, ClientFormData, ClientStatus } from "../types"
import { exportClientsToExcel } from "../utils"
import { AutoInvoicingBadge } from "../components/auto-invoicing-badge"
import { BudgetDisplay } from "../components/budget-display"
import { ClientRowMenu } from "../menus/client-row-menu"
import { ClientModal } from "../modals/client-modal"

`

fs.mkdirSync(path.join(root, "clients", "pages"), { recursive: true })
let pageContent = pageHeader + pageBody
pageContent = pageContent.replace(/async function handleExportClients\(\) \{[\s\S]*?URL\.revokeObjectURL\(url\)\n  \}/, `async function handleExportClients() {
    await exportClientsToExcel(filtered, tab, search)
  }`)
pageContent = pageContent.replace(/<ClientModal/g, "<ClientModal")
pageContent = pageContent.replace(/Omit<Client, "id" \| "status">/g, "ClientFormData")

fs.writeFileSync(path.join(root, "clients", "pages", "clients-page.tsx"), pageContent)

const barrel = `export { ClientsPage } from "./pages/clients-page"
export type { Client, ClientFormData, ClientStatus } from "./types"
`

fs.writeFileSync(path.join(root, "clients", "index.ts"), barrel)
console.log("Wrote client-modal, clients-page, clients/index.ts")
