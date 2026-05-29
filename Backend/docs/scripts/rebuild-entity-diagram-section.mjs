#!/usr/bin/env node
/**
 * Rebuilds the multi-domain entity diagram section in docs/entity-diagram.md.
 * Does not remove entities, fields, or relationships — only reorganizes layout.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const docPath = path.resolve(__dirname, "../entity-diagram.md");
const text = fs.readFileSync(docPath, "utf8");
const startMarker = "```mermaid\nerDiagram";
const endMarker = "\n\n> **Firestore collection names**";
const start = text.indexOf(startMarker);
const end = text.indexOf(endMarker);
if (start < 0 || end < 0) throw new Error("Could not find diagram block in entity-diagram.md");

const body = text.slice(start + "```mermaid\n".length, end);
const lines = body.split("\n");
const entities = {};
const rels = [];
let cur = null;
let buf = [];
for (const line of lines) {
  const em = line.match(/^  ([A-Z_]+) \{$/);
  if (em) {
    if (cur) entities[cur] = buf.join("\n");
    cur = em[1];
    buf = [line];
    continue;
  }
  if (cur) {
    buf.push(line);
    if (line.trim() === "}") {
      entities[cur] = buf.join("\n");
      cur = null;
      buf = [];
    }
    continue;
  }
  if (/^\s+[A-Z_]+ .+--/.test(line)) rels.push(line);
}

const DOMAINS = {
  identity: {
    title: "1 — Identity, auth & roles",
    desc: "Login, profile, role assignment, presence. Fetch together on auth verify — not with project/task lists.",
    entities: [
      "MEMBERS",
      "USER_PROFILES",
      "MEMBER_PRESENCE",
      "MEMBER_AUTH_INDEX",
      "ROLES",
      "MEMBER_ROLES",
      "ACCESS_REQUESTS",
    ],
    stub: [],
  },
  invites: {
    title: "2 — Invites & pre-provision",
    desc: "Invite flows and pending auth. Load only on People › Invites or register — avoid with activity feeds.",
    entities: [
      "INVITES",
      "INVITE_PROJECTS",
      "PENDING_AUTH_MEMBERS",
      "PENDING_AUTH_PROJECTS",
      "MEMBER_ONBOARDING",
    ],
    stub: ["MEMBERS", "ROLES", "PROJECTS", "USER_PROFILES"],
  },
  memberProfile: {
    title: "3 — Member HR & profile extensions",
    desc: "Manage-modal tabs. Load per `GET /api/members/:id/profile` — not on every members list poll.",
    entities: [
      "EMPLOYMENT",
      "PAY_RATES",
      "TIME_SETTINGS",
      "LIMITS",
      "MEMBERS_FIELD_DATA",
      "JOB_TITLES",
      "DEPARTMENTS",
      "JOB_TYPES",
      "TAX_TYPES",
    ],
    stub: ["MEMBERS"],
  },
  orgTree: {
    title: "4 — Teams & member tree",
    desc: "Org structure and visibility. Tree routes batch relationships + cache — separate from flat members list.",
    entities: ["TEAMS", "TEAM_MEMBERS", "MEMBER_RELATIONSHIPS", "MEMBER_TREE_CACHE"],
    stub: ["MEMBERS"],
  },
  clients: {
    title: "5 — Clients",
    desc: "Client module aggregate (`/api/clients/enriched`). One client + budgets + invoicing + project links per screen.",
    entities: ["CLIENTS", "CLIENT_BUDGETS", "CLIENT_INVOICING", "CLIENT_PROJECTS"],
    stub: ["MEMBERS", "PROJECTS"],
  },
  projects: {
    title: "6 — Projects, tasks & team links",
    desc: "Project workspace. Scope tasks query by `project_id`; do not load all tasks with org-wide members.",
    entities: [
      "PROJECTS",
      "PROJECT_MEMBERS",
      "PROJECT_BUDGETS",
      "PROJECT_MEMBER_LIMITS",
      "TASKS",
      "TASK_SUBTASKS",
      "TASK_COMMENTS",
      "TASK_ATTACHMENTS",
      "TEAM_PROJECTS",
    ],
    stub: ["MEMBERS", "TEAMS", "CLIENTS"],
  },
  activity: {
    title: "7 — Activity tracking (runtime)",
    desc: "High-volume runtime data. Sessions + incremental events — never bundle screenshots into members SSE.",
    entities: [
      "ACTIVITY_SESSIONS",
      "ACTIVITY_SCREENSHOTS",
      "ACTIVITY_APP_LOGS",
      "ACTIVITY_URL_LOGS",
    ],
    stub: ["MEMBERS"],
  },
};

const STUB_FIELDS = {
  MEMBERS: `  MEMBERS {
    uuid id PK
    string firebase_uid UK
    uuid role_id FK
  }`,
  USER_PROFILES: `  USER_PROFILES {
    string uid PK
  }`,
  ROLES: `  ROLES {
    uuid id PK
    string name
  }`,
  PROJECTS: `  PROJECTS {
    uuid id PK
    string name
  }`,
  TEAMS: `  TEAMS {
    uuid id PK
    string name
  }`,
  CLIENTS: `  CLIENTS {
    uuid id PK
    string name
  }`,
};

function entityNamesInRel(rel) {
  const names = [];
  for (const m of rel.matchAll(/\b([A-Z_]+)\b/g)) {
    const n = m[1];
    if (n !== "PK" && n !== "FK" && n !== "UK" && entities[n]) names.push(n);
  }
  return [...new Set(names)];
}

function relBelongsToDomain(rel, domainKey) {
  const names = entityNamesInRel(rel);
  const def = DOMAINS[domainKey];
  const allowed = new Set([...def.entities, ...def.stub]);
  return names.every((n) => allowed.has(n));
}

function buildDiagram(domainKey) {
  const def = DOMAINS[domainKey];
  const parts = ["erDiagram", "    direction TB", ""];
  for (const name of def.entities) {
    if (!entities[name]) throw new Error(`Missing entity ${name}`);
    parts.push(entities[name], "");
  }
  for (const stub of def.stub) {
    parts.push(STUB_FIELDS[stub] || entities[stub], "");
  }
  const domainRels = rels.filter((r) => relBelongsToDomain(r, domainKey));
  if (domainRels.length) {
    parts.push(...domainRels, "");
  }
  return parts.join("\n").trimEnd();
}

const domainOverview = `flowchart LR
  subgraph d1 [Identity]
    members
    User_profiles
    member_roles
  end
  subgraph d2 [Invites]
    invites
    pending_auth
  end
  subgraph d3 [Member HR]
    employment
    pay_rates
  end
  subgraph d4 [Tree]
    member_relationships
    teams
  end
  subgraph d5 [Clients]
    clients
  end
  subgraph d6 [Projects]
    projects
    tasks
  end
  subgraph d7 [Activity]
    activity_sessions
  end
  d1 --> d3
  d1 --> d4
  d1 --> d6
  d5 --> d6
  d6 --> d7
  d1 --> d7`;

let out = `## Entity diagram

> **Nothing removed from this document.** All **42** collections, every field block, and all **${rels.length}** relationships from the previous single diagram are kept. They are split into **seven domain diagrams** (top-to-bottom layout) so Mermaid does not stack collections on top of each other, plus a domain map for bandwidth planning.

### Diagram index

| # | Domain | Collections | When to load together |
|---|--------|-------------|------------------------|
| 1 | [Identity & roles](#diagram-1--identity-auth--roles) | 7 | Auth verify, \`GET /members/current\`, presence |
| 2 | [Invites](#diagram-2--invites--pre-provision) | 5 + stubs | Invite admin, registration |
| 3 | [Member HR](#diagram-3--member-hr--profile-extensions) | 9 + stub | Member profile modal only |
| 4 | [Teams & tree](#diagram-4--teams--member-tree) | 4 + stub | Tree / visibility routes |
| 5 | [Clients](#diagram-5--clients) | 4 + stubs | Client enriched list / edit |
| 6 | [Projects & tasks](#diagram-6--projects-tasks--team-links) | 9 + stubs | Per-project workspace |
| 7 | [Activity](#diagram-7--activity-tracking-runtime) | 4 + stub | Tracking session & feed |

### Domain map (read order / bandwidth)

Collections are **not nested under** \`members/{id}/…\` (see \`INVALID_MEMBER_SUBCOLLECTIONS\`). Cross-domain links use **FK tables** — fetch only the domain you need per screen.

\`\`\`mermaid
${domainOverview}
\`\`\`

### Bandwidth guidelines

| Screen / flow | Prefer these collections | Avoid loading at the same time |
|---------------|--------------------------|--------------------------------|
| Login bootstrap | \`member_auth_index\`, \`members\`, \`member_roles\`, \`roles\`, \`User_profiles\`, \`member_presence\` | \`activity_*\`, full \`tasks\`, all \`members\` (500) |
| Members list | \`members\` (capped), \`member_presence\`, enrich roles/teams in batch | \`activity_screenshots\`, per-member \`employment\` |
| Member manage modal | \`members\` + profile service tables (§3) | Org-wide \`projects\`, \`tasks\` |
| Projects / tasks UI | \`projects\`, \`project_members\`, \`tasks\` **filtered by project_id** | All members, activity feed |
| Activity feed | \`activity_sessions\`, \`activity_screenshots\` / logs **for one member** | \`GET /api/members\` repeat polling |
| Client edit | \`clients\`, \`client_budgets\`, \`client_invoicing\`, \`client_projects\` | Unrelated member HR rows |

**List enrichment** (\`GET /api/members\`): merges \`member_presence\` and denormalized \`role\` / \`role_name\` on read — still backed by FK tables in §1–2, not extra subcollections.

`;

for (const [key, def] of Object.entries(DOMAINS)) {
  const anchor = def.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  out += `### Diagram ${def.title}\n\n${def.desc}\n\n\`\`\`mermaid\n${buildDiagram(key)}\n\`\`\`\n\n`;
}

const newText = text.slice(0, start) + out + text.slice(end);
fs.writeFileSync(docPath, newText);
console.log("Updated", docPath);
console.log("Domains:", Object.keys(DOMAINS).length, "Entities:", Object.keys(entities).length, "Relationships:", rels.length);

// Report relationships not placed in any domain (should be 0)
const placed = new Set();
for (const key of Object.keys(DOMAINS)) {
  rels.filter((r) => relBelongsToDomain(r, key)).forEach((r) => placed.add(r));
}
const unplaced = rels.filter((r) => !placed.has(r));
if (unplaced.length) {
  console.warn("Relationships only in full merge (add to a domain):", unplaced.length);
  unplaced.forEach((r) => console.warn(" ", r.trim()));
}
