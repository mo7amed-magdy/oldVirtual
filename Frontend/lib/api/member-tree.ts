import { apiFetch } from "./http"
import { getApiBaseUrl } from "./url"
import { getFirebaseAuth } from "@/lib/firebase/config"

const API_BASE = getApiBaseUrl()

export interface MemberTreeNode {
  id: string
  name: string
  email: string
  role: string
  firebase_uid: string
}

export interface MemberTreeEdge {
  id: string
  parent_member_id: string
  child_member_id: string
  relationship_type: string
}

export interface MemberTreeGraph {
  nodes: MemberTreeNode[]
  edges: MemberTreeEdge[]
}

export async function getVisualMemberTree(): Promise<MemberTreeGraph> {
  const auth = getFirebaseAuth()
  const token = await auth.currentUser?.getIdToken()
  if (!token) throw new Error("Not authenticated")

  const res = await apiFetch(`${API_BASE}/api/member-relationships/visual-tree`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  const json = (await res.json()) as {
    success?: boolean
    error?: string
    data?: MemberTreeGraph
  }
  if (!res.ok || json.success !== true || !json.data) {
    throw new Error(json.error || `Failed to load member tree: ${res.status}`)
  }
  return json.data
}
