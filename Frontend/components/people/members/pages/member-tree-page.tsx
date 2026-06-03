"use client"

import { useEffect, useMemo, useState } from "react"
import { Network, ShieldAlert } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/providers/theme-context"
import { useAuth } from "@/components/providers/auth-context"
import { dark, light } from "@/constants/ui/people"
import { getVisualMemberTree, type MemberTreeEdge, type MemberTreeNode } from "@/lib/api/member-tree"
import { getMembers } from "@/lib/api"
import type { Member } from "@/types/people/members"

type TreeNode = {
  node: MemberTreeNode
  children: TreeNode[]
}

function buildTree(nodes: MemberTreeNode[], edges: MemberTreeEdge[]): TreeNode[] {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]))
  const childMap = new Map<string, string[]>()
  const childIds = new Set<string>()

  for (const edge of edges) {
    if (!nodeMap.has(edge.parent_member_id) || !nodeMap.has(edge.child_member_id)) continue
    const list = childMap.get(edge.parent_member_id) || []
    list.push(edge.child_member_id)
    childMap.set(edge.parent_member_id, list)
    childIds.add(edge.child_member_id)
  }

  const roots = nodes.filter((n) => !childIds.has(n.id))

  const toTree = (id: string, visited: Set<string>): TreeNode => {
    const nextVisited = new Set(visited)
    nextVisited.add(id)
    const children = (childMap.get(id) || [])
      .filter((childId) => !visited.has(childId))
      .map((childId) => toTree(childId, nextVisited))
    return { node: nodeMap.get(id)!, children }
  }

  return roots.map((r) => toTree(r.id, new Set()))
}

function TreeBranch({ item, isDark }: { item: TreeNode; isDark: boolean }) {
  const node = item.node
  return (
    <li className="relative pl-6">
      <div className={cn("absolute left-2 top-0 h-full w-px", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
      <div className={cn("absolute left-2 top-6 h-px w-4", isDark ? "bg-[#2e3447]" : "bg-slate-200")} />
      <div className={cn("rounded-xl border px-3 py-2", isDark ? "border-[#3d4a3d]/40 bg-[#151b2d]" : "border-slate-200 bg-white")}>
        <p className={cn("text-sm font-semibold", isDark ? "text-[#dce1fb]" : "text-slate-800")}>{node.name}</p>
        <p className={cn("text-xs", isDark ? "text-[#bccbb9]" : "text-slate-500")}>
          {node.email} · {node.role}
        </p>
      </div>
      {item.children.length > 0 && (
        <ul className="mt-2 space-y-2">
          {item.children.map((child) => (
            <TreeBranch key={child.node.id} item={child} isDark={isDark} />
          ))}
        </ul>
      )}
    </li>
  )
}

export function MemberTreePage() {
  const { isDark } = useTheme()
  const { user } = useAuth()
  const t = isDark ? dark : light
  const [nodes, setNodes] = useState<MemberTreeNode[]>([])
  const [edges, setEdges] = useState<MemberTreeEdge[]>([])
  const [members, setMembers] = useState<Member[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let cancelled = false
    setIsLoading(true)
    setError("")
    
    Promise.all([getVisualMemberTree(), getMembers({ fields: ["id", "first_name", "last_name", "work_email", "role_name", "role", "role_id", "status"] })])
      .then(([graph, membersData]) => {
        if (cancelled) return
        setNodes(graph.nodes || [])
        setEdges(graph.edges || [])
        setMembers(membersData || [])
      })
      .catch((err) => {
        if (cancelled) return
        setError(err instanceof Error ? err.message : "Failed to load member tree")
      })
      .finally(() => {
        if (cancelled) return
        setIsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  // Determine current user's role
  const currentEmail = (user?.email || "").trim().toLowerCase()
  const currentUid = (user?.uid || "").trim()
  const currentMemberRecord =
    members.find((m) => (m.firebaseUid || "").trim() === currentUid) ??
    members.find((m) => (m.email || "").trim().toLowerCase() === currentEmail)
  const currentMemberRole = currentMemberRecord?.role ?? ""
  const normalizedRole = currentMemberRole.toLowerCase().replace(/\s+/g, "")
  const isViewer = normalizedRole === "viewer" || normalizedRole === "client" || normalizedRole === "user"

  // Filter nodes and edges for viewers
  const filteredNodes = useMemo(() => {
    if (!isViewer || !currentMemberRecord) return nodes
    return nodes.filter((node) => node.firebase_uid === currentUid)
  }, [nodes, isViewer, currentMemberRecord, currentUid])

  const filteredEdges = useMemo(() => {
    if (!isViewer || !currentMemberRecord) return edges
    // Remove all edges for viewers since they only see themselves
    return []
  }, [edges, isViewer, currentMemberRecord])

  const tree = useMemo(() => buildTree(filteredNodes, filteredEdges), [filteredNodes, filteredEdges])

  return (
    <div className="px-4 py-6 space-y-4">
      <div className={cn("rounded-xl border p-4", t.tableBorder, t.tableBg)}>
        <div className="flex items-center gap-2">
          <Network className="h-5 w-5" />
          <h2 className={cn("text-lg font-semibold", isDark ? "text-[#dce1fb]" : "text-slate-800")}>Members Tree</h2>
        </div>
        <p className={cn("mt-1 text-sm", isDark ? "text-[#bccbb9]" : "text-slate-500")}>
          Visual hierarchy of who added whom across your workspace.
        </p>
      </div>

      {isLoading ? (
        <div className={cn("rounded-xl border p-6 text-sm", t.tableBorder, t.tableBg)}>Loading tree...</div>
      ) : error ? (
        <div className={cn("rounded-xl border p-4 text-sm", isDark ? "border-red-500/30 bg-red-500/10 text-red-200" : "border-red-200 bg-red-50 text-red-700")}>
          <div className="flex items-center gap-2 font-medium">
            <ShieldAlert className="h-4 w-4" />
            Access or loading error
          </div>
          <p className="mt-1">{error}</p>
        </div>
      ) : !tree.length ? (
        <div className={cn("rounded-xl border p-6 text-sm", t.tableBorder, t.tableBg)}>No tree data found.</div>
      ) : (
        <div className={cn("rounded-xl border p-4", t.tableBorder, t.tableBg)}>
          <ul className="space-y-3">
            {tree.map((root) => (
              <TreeBranch key={root.node.id} item={root} isDark={isDark} />
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
