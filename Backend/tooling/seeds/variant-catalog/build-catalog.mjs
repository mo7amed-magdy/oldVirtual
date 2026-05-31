import crypto from "node:crypto";
import { SEED_TAG, SEED_VERSION, stableId } from "../lib/stable-id.mjs";

/** Hard cap per collection. Raise selectively for collections needing >10 for UI coverage. */
const MAX = 10;
const MAX_EXTENDED = 20;

const now = new Date();
const daysAgo = (n) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);
const daysAhead = (n) => new Date(now.getTime() + n * 24 * 60 * 60 * 1000);

function tag(extra = {}) {
  return { _seedTag: SEED_TAG, _seedVersion: SEED_VERSION, ...extra };
}

function cap(rows, max = MAX) {
  return rows.slice(0, max);
}

function memberRow(key, first, last, email, roleName, status, extras = {}) {
  const id = stableId(`member.${key}`);
  const roleId = stableId(`role.${roleName.toLowerCase().replace(/\s+/g, "")}`);
  return tag({
    id,
    first_name: first,
    last_name: last,
    work_email: email,
    personal_email: extras.personalEmail ?? "",
    employee_id: extras.employeeId ?? `EMP-${key.toUpperCase().replace(/\./g, "-")}`,
    ip_address: extras.ip ?? "192.168.1.10",
    status,
    role_id: roleId,
    role_name: roleName,
    role: roleName,
    pay_rate: extras.payRate ?? 45,
    weekly_limit: extras.weeklyLimit ?? "40h",
    date_added: extras.dateAdded ?? daysAgo(extras.daysAgo ?? 30),
    created_by: stableId("member.owner"),
    updated_by: stableId("member.owner"),
    updated_at: now,
    firebase_uid: extras.firebaseUid ?? "",
    phone: extras.phone ?? "",
  });
}

/**
 * Production-style variant dataset (v4): up to 20 docs for task-heavy collections,
 * realistic fields, high variance across all statuses/priorities/roles.
 * @returns {{ collections: Record<string, Array<Record<string, unknown>>>, registry: Array<{collection: string, id: string}>, meta: object }}
 */
export function buildCatalog() {
  const roles = cap(
    [
      { key: "owner", name: "Owner" },
      { key: "admin", name: "Admin" },
      { key: "manager", name: "Manager" },
      { key: "employee", name: "Employee" },
      { key: "viewer", name: "Viewer" },
      { key: "client", name: "Client" },
      { key: "user", name: "User" },
    ].map((r) =>
      tag({
        id: stableId(`role.${r.key}`),
        name: r.name,
        description: `Default ${r.name} role for Virtual Tracker`,
        created_at: daysAgo(365),
        created_by: stableId("member.owner"),
        updated_by: stableId("member.owner"),
      }),
    ),
  );

  const lookup = (prefix, names) =>
    cap(
      names.map((name, i) =>
        tag({
          id: stableId(`${prefix}.${i}`),
          name,
          list_ranking: String(i + 1),
          created_at: daysAgo(90),
          created_by: stableId("member.owner"),
          updated_by: stableId("member.owner"),
        }),
      ),
    );

  const jobTitles = lookup("jobtitle", [
    "Product Owner",
    "Engineering Manager",
    "Senior Frontend Engineer",
    "Backend Engineer",
    "QA Lead",
    "UX Designer",
    "DevOps Engineer",
    "Technical Program Manager",
    "Client Success Manager",
    "Junior Software Engineer",
  ]);

  const departments = lookup("dept", [
    "Executive",
    "Product",
    "Engineering",
    "Design",
    "Quality Assurance",
    "Client Services",
    "Operations",
    "Infrastructure",
    "Security",
    "People Operations",
  ]);

  const jobTypes = lookup("jobtype", [
    "Full-time",
    "Part-time",
    "Contractor",
    "Intern",
    "Temporary",
    "Consultant",
    "Seasonal",
    "Apprentice",
    "Fellow",
    "Volunteer",
  ]);

  const taxTypes = lookup("taxtype", [
    "W-2",
    "1099",
    "Exempt",
    "International contractor",
    "Corp-to-corp",
    "LLC",
    "S-Corp",
    "Partnership",
    "Grant-funded",
    "Stipend",
  ]);

  // ─── Members (10, varied statuses/roles for Members page) ──────────────────

  const members = cap([
    memberRow("owner", "Olivia", "Chen", "olivia.chen@variant-test.local", "Owner", "active", {
      payRate: 0,
      weeklyLimit: "No limit",
      daysAgo: 800,
      ip: "10.0.0.1",
      phone: "+1-415-555-0100",
    }),
    memberRow("po", "Marcus", "Rivera", "marcus.rivera@variant-test.local", "Manager", "active", {
      payRate: 92,
      daysAgo: 420,
      employeeId: "EMP-PO-001",
      phone: "+1-212-555-0142",
      ip: "10.0.1.22",
    }),
    memberRow("engmgr", "Elena", "Vasquez", "elena.vasquez@variant-test.local", "Manager", "active", {
      payRate: 88,
      weeklyLimit: "45h",
      daysAgo: 310,
      phone: "+1-512-555-0198",
      ip: "10.0.1.45",
    }),
    memberRow("fe", "James", "Okonkwo", "james.okonkwo@variant-test.local", "Employee", "active", {
      payRate: 78,
      daysAgo: 240,
      phone: "+1-646-555-0167",
      ip: "10.0.2.11",
    }),
    memberRow("be", "Priya", "Sharma", "priya.sharma@variant-test.local", "Employee", "active", {
      payRate: 76,
      daysAgo: 220,
      phone: "+1-408-555-0133",
      ip: "10.0.2.33",
    }),
    memberRow("qa", "David", "Kim", "david.kim@variant-test.local", "Employee", "active", {
      payRate: 68,
      daysAgo: 180,
      phone: "+1-206-555-0188",
      ip: "10.0.2.55",
    }),
    memberRow("ux", "Sarah", "Mitchell", "sarah.mitchell@variant-test.local", "Employee", "active", {
      payRate: 72,
      daysAgo: 160,
      phone: "+1-303-555-0124",
      ip: "10.0.2.77",
    }),
    memberRow("client.horizon", "Blake", "Horizon", "blake.horizon@horizon-retail.com", "Client", "active", {
      payRate: 0,
      daysAgo: 500,
      employeeId: "CLI-HORIZON-01",
      phone: "+1-877-555-7700",
      ip: "203.0.113.10",
    }),
    memberRow("viewer", "Quinn", "Reed", "quinn.reed@variant-test.local", "Viewer", "active", {
      payRate: 0,
      weeklyLimit: "20h",
      daysAgo: 90,
      ip: "10.0.3.99",
    }),
    // Inactive member — tests disabled-state styling in Members table
    memberRow("intern", "Sam", "Nguyen", "sam.nguyen@variant-test.local", "User", "inactive", {
      payRate: 28,
      weeklyLimit: "20h",
      daysAgo: 45,
      phone: "+1-617-555-0155",
      ip: "10.0.3.21",
    }),
  ]);

  const memberPresence = cap(
    members.map((m, i) => {
      const statuses = ["online", "idle", "offline", "online", "offline", "online", "idle", "offline", "online", "idle"];
      return tag({
        id: m.id,
        member_id: m.id,
        tracking_status: statuses[i],
        last_presence_at: daysAgo(i % 4),
        profile_linked_records_at: daysAgo(8),
      });
    }),
  );

  const memberRoles = cap(
    members.map((m) =>
      tag({
        id: stableId(`memberrole.${m.id}`),
        member_id: m.id,
        role_id: m.role_id,
        role_name: m.role_name ?? m.role,
        member_name: `${m.first_name} ${m.last_name}`.trim(),
        member_work_email: m.work_email,
        assigned_at: m.date_added,
        assigned_by: stableId("member.owner"),
      }),
    ),
  );

  const employment = cap(
    members
      .filter((m) => m.role !== "Client")
      .map((m, i) =>
        tag({
          id: stableId(`employment.${m.id}`),
          member_id: m.id,
          job_title_id: jobTitles[i % jobTitles.length].id,
          department_id: departments[i % departments.length].id,
          job_type_id: jobTypes[i % jobTypes.length].id,
          tax_type_id: taxTypes[i % taxTypes.length].id,
          work_address: `${1200 + i * 17} Commerce Street, Floor ${3 + (i % 4)}, Austin, TX 78701`,
          mailing_address: i % 2 === 0,
          employment_type: i % 3 === 0 ? "Contractor - hourly" : "FTE - salary (full-time employee)",
          employed_through: "Direct - hired by us",
          workplace_model: ["Hybrid", "Remote", "In-office"][i % 3],
          pct_in_office: [40, 0, 80][i % 3],
          pct_remote: [60, 100, 20][i % 3],
          tax_info: "Standard US withholding — W-4 on file",
          account_code: `GL-ENG-${4100 + i}`,
          currency: "USD",
          start_date: daysAgo(400 - i * 20),
          end_date: m.status === "inactive" ? daysAgo(10) : null,
          termination_reason: m.status === "inactive" ? "Contract ended — not renewed for Q3" : "",
          employment_comments:
            i === 0
              ? "Founding team member; primary stakeholder for delivery governance."
              : i === 5
                ? "Leads regression automation and release certification for client-facing portals."
                : "",
          created_by: stableId("member.owner"),
          updated_by: stableId("member.owner"),
          updated_at: now,
        }),
      ),
  );

  const payRates = cap(
    members
      .filter((m) => Number(m.pay_rate) > 0)
      .map((m) =>
        tag({
          id: stableId(`payrate.${m.id}`),
          member_id: m.id,
          type: m.role === "User" ? "hourly" : "hourly",
          rate: m.pay_rate,
          currency: "USD",
          pay_period: "hour",
          require_timesheet_approval: m.role === "Employee" || m.role === "User",
          effective_date: daysAgo(120),
          status: "active",
          note: m.role === "User" ? "Intern cohort — capped at 20h/week" : "",
          created_by: stableId("member.owner"),
          updated_by: stableId("member.owner"),
        }),
      ),
  );

  const timeSettings = cap(
    members.map((m, i) =>
      tag({
        id: stableId(`timesettings.${m.id}`),
        member_id: m.id,
        able_to_track_time: m.status === "active" && m.role !== "Viewer",
        keep_idle_time: i % 2 === 0 ? "yes" : "no",
        idle_timeout: "5m",
        modify_time: i % 3 === 0 ? "yes" : "no",
        require_approval: m.role === "Employee",
        work_days: [1, 2, 3, 4, 5],
        disable_tracking_specific_days: i === 4,
        updated_by: stableId("member.owner"),
      }),
    ),
  );

  const limits = members.slice(0, 5).flatMap((m, i) => [
    tag({
      id: stableId(`limit.weekly.${m.id}`),
      member_id: m.id,
      limit_type: "weekly",
      value: m.weekly_limit === "No limit" ? 0 : 40,
      updated_by: stableId("member.owner"),
      updated_at: now,
    }),
    tag({
      id: stableId(`limit.daily.${m.id}`),
      member_id: m.id,
      limit_type: "daily",
      value: 8,
      updated_by: stableId("member.owner"),
      updated_at: now,
    }),
  ]);

  // All 8 combinations of onboarding steps so the modal renders every progress state
  const memberOnboarding = cap(
    members.map((m, i) => {
      // Spread: (T,T,T), (T,T,F), (T,F,F), (F,F,F), (T,T,T), (T,T,F), (T,F,F), (F,F,F), (T,T,T), (T,T,F)
      const created =    [true,  true,  true,  false, true,  true,  true,  false, true,  true ][i];
      const downloaded = [true,  true,  false, false, true,  true,  false, false, true,  true ][i];
      const tracked =    [true,  false, false, false, true,  false, false, false, true,  false][i];
      return tag({
        id: stableId(`onboarding.${m.id}`),
        member_id: m.id,
        invite_id: "",
        created_account: created,
        created_account_at: created ? daysAgo(18 - i) : null,
        downloaded_app: downloaded,
        downloaded_app_at: downloaded ? daysAgo(14 - i) : null,
        tracked_time: tracked,
        tracked_time_at: tracked ? daysAgo(9 - i) : null,
        last_reminder_sent_at: i === 9 ? daysAgo(1) : null,
        last_reminder_sent_by: i === 9 ? stableId("member.engmgr") : "",
        created_at: daysAgo(25),
        created_by: stableId("member.owner"),
        updated_by: stableId("member.engmgr"),
        updated_at: now,
      });
    }),
  );

  // ─── Member relationships (20) — deeper tree for Members Tree view ──────────

  const memberRelationships = cap(
    [
      { parent: "owner",        child: "po",           type: "admin_create" },
      { parent: "owner",        child: "engmgr",       type: "admin_create" },
      { parent: "po",           child: "engmgr",       type: "admin_create" },
      { parent: "engmgr",       child: "fe",           type: "invite",          projects: ["horizon-replatform", "design-system"] },
      { parent: "engmgr",       child: "be",           type: "invite",          projects: ["summit-portal", "atlas-fleet"] },
      { parent: "engmgr",       child: "qa",           type: "invite",          projects: ["summit-portal", "nova-hipaa"] },
      { parent: "engmgr",       child: "ux",           type: "invite",          projects: ["pine-cms", "design-system"] },
      { parent: "po",           child: "viewer",       type: "invite",          projects: ["atlas-fleet"] },
      { parent: "fe",           child: "intern",       type: "preprovision",    projects: ["design-system"] },
      { parent: "owner",        child: "client.horizon", type: "admin_create" },
      { parent: "client.horizon", child: "viewer",    type: "invite" },
      // Extra edges for deeper tree rendering
      { parent: "engmgr",       child: "po",           type: "admin_create" },
      { parent: "be",           child: "intern",       type: "invite",          projects: ["atlas-fleet"] },
      { parent: "qa",           child: "viewer",       type: "invite",          projects: ["nova-hipaa"] },
      { parent: "ux",           child: "intern",       type: "invite",          projects: ["design-system"] },
      { parent: "po",           child: "fe",           type: "invite",          projects: ["horizon-replatform"] },
      { parent: "owner",        child: "qa",           type: "admin_create" },
      { parent: "fe",           child: "qa",           type: "invite",          projects: ["design-system"] },
      { parent: "po",           child: "be",           type: "invite",          projects: ["summit-portal"] },
      { parent: "engmgr",       child: "client.horizon", type: "admin_create" },
    ].map((edge, i) =>
      tag({
        id: stableId(`rel.${edge.parent}.${edge.child}.${i}`),
        parent_member_id: stableId(`member.${edge.parent}`),
        child_member_id: stableId(`member.${edge.child}`),
        relationship_type: edge.type ?? "invite",
        projects: (edge.projects ?? []).map((p) => stableId(`project.${p}`)),
        created_at: daysAgo(200 - i * 8),
        created_by: stableId("member.owner"),
      }),
    ),
    MAX_EXTENDED,
  );

  // ─── Teams (10) ────────────────────────────────────────────────────────────

  const teams = cap(
    [
      { key: "platform",   name: "Platform Engineering" },
      { key: "frontend",   name: "Frontend Guild" },
      { key: "backend",    name: "Backend Services" },
      { key: "mobile",     name: "Mobile Apps" },
      { key: "design",     name: "Product Design" },
      { key: "qa",         name: "Quality & Release" },
      { key: "devops",     name: "DevOps & SRE" },
      { key: "data",       name: "Data & Analytics" },
      { key: "client-ops", name: "Client Operations" },
      { key: "security",   name: "Security Engineering" },
    ].map((t) =>
      tag({
        id: stableId(`team.${t.key}`),
        name: t.name,
        schedule_weekly_report: t.key !== "design",
        created_at: daysAgo(120),
        created_by: stableId("member.owner"),
        updated_by: stableId("member.owner"),
      }),
    ),
  );

  // ─── Team members (20) — multiple leads+members per team for TeamDetailsModal ─

  const teamMembers = cap(
    [
      ["platform",   "engmgr",  true ],
      ["platform",   "fe",      false],
      ["platform",   "be",      false],
      ["frontend",   "fe",      true ],
      ["frontend",   "ux",      false],
      ["frontend",   "intern",  false],
      ["backend",    "be",      true ],
      ["backend",    "qa",      false],
      ["mobile",     "fe",      true ],
      ["mobile",     "be",      false],
      ["design",     "ux",      true ],
      ["design",     "intern",  false],
      ["qa",         "qa",      true ],
      ["qa",         "fe",      false],
      ["devops",     "engmgr",  true ],
      ["devops",     "be",      false],
      ["data",       "be",      true ],
      ["client-ops", "po",      true ],
      ["client-ops", "ux",      false],
      ["security",   "engmgr",  true ],
    ].map(([teamKey, mk, isLead]) =>
      tag({
        id: stableId(`tm.${teamKey}.${mk}`),
        team_id: stableId(`team.${teamKey}`),
        member_id: stableId(`member.${mk}`),
        is_lead: isLead,
        joined_at: daysAgo(90),
        assigned_by: stableId("member.owner"),
        updated_by: stableId("member.owner"),
      }),
    ),
    MAX_EXTENDED,
  );

  // ─── Clients (10) ──────────────────────────────────────────────────────────

  const clientDefs = [
    { key: "horizon", member: "client.horizon", name: "Horizon Retail Group",          industry: "Omnichannel retail",             status: "active",   city: "Austin"        },
    { key: "summit",  member: null,             name: "Summit Capital Partners",        industry: "Investment banking & wealth",    status: "active",   city: "Boston"        },
    { key: "nova",    member: null,             name: "NovaCare Health Systems",        industry: "Regional hospital network",      status: "active",   city: "Seattle"       },
    { key: "atlas",   member: null,             name: "Atlas Logistics International",  industry: "Freight & last-mile delivery",   status: "active",   city: "Chicago"       },
    { key: "pine",    member: null,             name: "PineStream Media",               industry: "Subscription video platform",    status: "active",   city: "Los Angeles"   },
    { key: "ridge",   member: null,             name: "Ridge Energy Cooperative",       industry: "Renewable grid monitoring",      status: "active",   city: "Denver"        },
    { key: "cedar",   member: null,             name: "Cedar & Associates Legal",       industry: "eDiscovery & litigation support", status: "active",  city: "Washington"    },
    { key: "willow",  member: null,             name: "Willow Tech Onboarding",         industry: "B2B SaaS implementation",        status: "active",   city: "San Francisco" },
    { key: "maple",   member: null,             name: "Maple Foods Distribution",       industry: "Cold-chain supply chain",        status: "archived", city: "Minneapolis"   },
    { key: "birch",   member: null,             name: "Birch Travel Collective",        industry: "Corporate travel management",    status: "archived", city: "Miami"         },
  ];

  const clients = cap(
    clientDefs.map((c, i) =>
      tag({
        id: stableId(`client.${c.key}`),
        member_id: c.member ? stableId(`member.${c.member}`) : "",
        name: c.name,
        street_address: `${200 + i * 11} ${["Commerce", "Federal", "Pine", "Market", "Harbor"][i % 5]} Blvd`,
        city: c.city,
        state: ["TX", "MA", "WA", "IL", "CA", "CO", "DC", "CA", "MN", "FL"][i],
        zip: `${78700 + i}`,
        country: "USA",
        phone_number: `+1-800-555-${String(3000 + i).slice(-4)}`,
        email_addresses: `billing+${c.key}@clients.variant-test.local`,
        status: c.status,
        created_by: stableId("member.owner"),
        updated_by: stableId("member.po"),
        created_at: daysAgo(400 - i * 15),
        updated_at: now,
      }),
    ),
  );

  // ─── Projects (10) — 9 active + 1 archived, with health spread ────────────

  const projectDefs = [
    {
      key: "atlas-fleet",         name: "Atlas Fleet Visibility & ETA Platform",       clientKey: "atlas",   teamKey: "data",     status: "active",   billable: true,  budgetCost: 200000, budgetSpentPct: 0.25, health: "on_track", colorIdx: 0,
      notes: "High-performing program — strong budget headroom for Q3 rollout.",
    },
    {
      key: "horizon-replatform",  name: "Horizon Commerce Replatform (Shop + POS)",    clientKey: "horizon", teamKey: "platform", status: "active",   billable: true,  budgetCost: 120000, budgetSpentPct: 0.38, health: "on_track", colorIdx: 1,
      notes: "On track for holiday freeze; checkout latency SLO met in staging.",
    },
    {
      key: "design-system",       name: "Internal Design System 3.0",                  clientKey: null,      teamKey: "design",   status: "active",   billable: false, budgetCost: 45000,  budgetSpentPct: 0.42, health: "on_track", colorIdx: 2,
      notes: "Cross-product tokens and accessibility primitives.",
    },
    {
      key: "pine-cms",            name: "PineStream Creator CMS & Rights Management",  clientKey: "pine",    teamKey: "frontend", status: "active",   billable: true,  budgetCost: 95000,  budgetSpentPct: 0.55, health: "at_risk",  colorIdx: 3,
      notes: "Editorial workflows in UAT; DRM integration pending legal review.",
    },
    {
      key: "summit-portal",       name: "Summit Client Portal & Document Vault",       clientKey: "summit",  teamKey: "backend",  status: "active",   billable: true,  budgetCost: 80000,  budgetSpentPct: 0.88, health: "at_risk",  colorIdx: 4,
      notes: "At risk — burn rate exceeds forecast; scope creep on audit exports.",
    },
    {
      key: "nova-hipaa",          name: "NovaCare HIPAA Audit Automation",             clientKey: "nova",    teamKey: "security", status: "active",   billable: true,  budgetCost: 50000,  budgetSpentPct: 0.92, health: "stalled",  colorIdx: 5,
      notes: "Stalled on BAA amendments; two workstreams blocked by compliance.",
    },
    {
      key: "ridge-iot",           name: "Ridge Grid IoT Sensor Dashboard",             clientKey: "ridge",   teamKey: "devops",   status: "active",   billable: true,  budgetCost: 65000,  budgetSpentPct: 0.61, health: "on_track", colorIdx: 6,
      notes: "Telemetry pipeline stable; alerting rules under review with ops.",
    },
    {
      key: "cedar-discovery",     name: "Cedar Legal eDiscovery Ingest Pipeline",      clientKey: "cedar",   teamKey: "backend",  status: "active",   billable: false, budgetCost: 72000,  budgetSpentPct: 0.48, health: "at_risk",  colorIdx: 7,
      notes: "OCR throughput acceptable; privilege log UI in progress.",
    },
    {
      key: "mobile-payments",     name: "Horizon Mobile Payments SDK v2",              clientKey: "horizon", teamKey: "mobile",   status: "active",   billable: true,  budgetCost: 110000, budgetSpentPct: 0.33, health: "on_track", colorIdx: 8,
      notes: "Apple Pay certification scheduled; Android parity at 80%.",
    },
    {
      key: "horizon-v1-archive",  name: "Horizon Legacy Storefront (Archived)",        clientKey: "horizon", teamKey: "platform", status: "archived", billable: true,  budgetCost: 40000,  budgetSpentPct: 1.0,  health: "stalled",  colorIdx: 9,
      notes: "Decommissioned 2024 — retained for historical reporting only.",
    },
  ];

  const projects = cap(
    projectDefs.map((p, i) =>
      tag({
        id: stableId(`project.${p.key}`),
        name: p.name,
        billable: p.billable,
        disable_activity: i === 6,
        allow_project_tracking: true,
        disable_idle_time: i === 3,
        client_id: p.clientKey ? stableId(`client.${p.clientKey}`) : "",
        managers_notes: p.notes,
        users_notes: i % 2 === 0 ? "Contributors: log time to the nearest epic before EOD Friday." : "",
        viewers_notes: i === 4 ? "Read-only access to burn-down and milestone views." : "",
        status: p.status,
        health: p.health,
        color_index: p.colorIdx,
        created_at: daysAgo(280 - i * 12),
        created_by: stableId("member.owner"),
        updated_by: stableId("member.engmgr"),
        updated_at: now,
        archived_by: p.status === "archived" ? stableId("member.po") : "",
        archived_at: p.status === "archived" ? daysAgo(120) : null,
      }),
    ),
  );

  // ─── Client budgets (10, all type/based_on/resets combos covered) ──────────

  const clientBudgets = cap(
    clients.map((c, i) =>
      tag({
        id: stableId(`clientbudget.${c.id}`),
        client_id: c.id,
        type:      ["retainer",    "fixed",       "hourly",      "none",     "retainer",   "fixed",     "hourly",      "none",     "retainer",  "fixed"     ][i],
        based_on:  ["total",       "per_project", "per_person",  "total",    "per_project","per_person", "total",       "per_project","per_person","total"   ][i],
        cost:      [150000,        80000,         50000,         0,          95000,        65000,       72000,         40000,      25000,       18000       ][i],
        notify_at_pct: [80,        85,            90,            75,         80,           85,          90,            80,         85,          90          ][i],
        resets:    ["monthly",     "quarterly",   "yearly",      "never",    "monthly",    "quarterly", "yearly",      "never",    "monthly",   "quarterly" ][i],
        start_date: daysAgo(90 - i),
        created_by: stableId("member.owner"),
        updated_by: stableId("member.po"),
        created_at: daysAgo(90 - i),
        updated_at: now,
      }),
    ),
  );

  const clientInvoicing = cap(
    clients.map((c, i) =>
      tag({
        id: stableId(`clientinvoice.${c.id}`),
        client_id: c.id,
        custom_for_client: i % 3 === 0,
        notes:
          i === 1
            ? "Summit: Net 45, wire only, SOX-compliant invoice attachments required."
            : i === 2
              ? "Nova: HIPAA — no PHI in line-item descriptions."
              : "Standard Net 30 unless MSA states otherwise.",
        net_terms_days: i === 1 ? 45 : 30,
        tax_rate: 8.25,
        auto_invoicing: i % 2 === 0,
        auto_invoice_amount_based_on: i % 2 === 0 ? "hourly" : "fixed",
        auto_fixed_amount: i % 2 === 0 ? 0 : 3500,
        auto_invoice_frequency: ["monthly", "biweekly", "weekly"][i % 3],
        auto_invoice_delay_days: 3,
        auto_invoice_reminder_days: 7,
        auto_invoice_line_items: "time_and_materials",
        include_non_billable_time: false,
        include_expenses: i === 4,
        created_by: stableId("member.owner"),
        updated_by: stableId("member.po"),
        created_at: daysAgo(85 - i),
        updated_at: now,
      }),
    ),
  );

  // ─── Project members (20) — 2–3 per project for project details modal ──────

  const projectMembers = cap(
    [
      ["atlas-fleet",        "engmgr",        "manager"],
      ["atlas-fleet",        "be",            "member" ],
      ["atlas-fleet",        "qa",            "member" ],
      ["horizon-replatform", "po",            "manager"],
      ["horizon-replatform", "fe",            "member" ],
      ["horizon-replatform", "ux",            "member" ],
      ["summit-portal",      "engmgr",        "manager"],
      ["summit-portal",      "be",            "member" ],
      ["summit-portal",      "qa",            "member" ],
      ["nova-hipaa",         "engmgr",        "manager"],
      ["nova-hipaa",         "qa",            "member" ],
      ["nova-hipaa",         "be",            "member" ],
      ["pine-cms",           "po",            "manager"],
      ["pine-cms",           "ux",            "member" ],
      ["pine-cms",           "fe",            "member" ],
      ["mobile-payments",    "engmgr",        "manager"],
      ["mobile-payments",    "fe",            "member" ],
      ["design-system",      "po",            "manager"],
      ["design-system",      "ux",            "member" ],
      ["design-system",      "intern",        "member" ],
    ].map(([projKey, mk, role]) =>
      tag({
        id: stableId(`pm.${projKey}.${mk}`),
        project_id: stableId(`project.${projKey}`),
        member_id: stableId(`member.${mk}`),
        project_role: role,
        assigned_at: daysAgo(45),
        assigned_by: stableId("member.engmgr"),
        updated_by: stableId("member.engmgr"),
      }),
    ),
    MAX_EXTENDED,
  );

  const projectBudgets = cap(
    projectDefs
      .filter((p) => p.budgetCost > 0)
      .map((p, i) =>
        tag({
          id: stableId(`projectbudget.${p.key}`),
          project_id: stableId(`project.${p.key}`),
          type: i % 2 === 0 ? "fixed" : "hourly",
          based_on: "total",
          cost: p.budgetCost,
          notify_project_members: true,
          notify_at_pct: 85,
          who_to_notify: "managers",
          stop_timers_when_reached: p.budgetSpentPct >= 0.85,
          stop_timers_at_pct: 100,
          resets: "monthly",
          start_date: daysAgo(60),
          include_non_billable_time: false,
          created_at: daysAgo(60),
          created_by: stableId("member.owner"),
          updated_by: stableId("member.engmgr"),
          /** UI derives spent from time entries; seed tag for test dashboards */
          _seedBudgetSpentPct: p.budgetSpentPct,
        }),
      ),
  );

  const projectMemberLimits = cap(
    [
      ["atlas-fleet",        "be",     160],
      ["summit-portal",      "be",     80 ],
      ["summit-portal",      "qa",     60 ],
      ["nova-hipaa",         "qa",     40 ],
      ["horizon-replatform", "fe",     120],
      ["pine-cms",           "ux",     90 ],
      ["mobile-payments",    "fe",     100],
      ["ridge-iot",          "be",     70 ],
      ["cedar-discovery",    "be",     55 ],
      ["design-system",      "intern", 25 ],
    ].map(([projKey, mk, hours], i) =>
      tag({
        id: stableId(`pmlimit.${projKey}.${mk}`),
        project_id: stableId(`project.${projKey}`),
        member_id: stableId(`member.${mk}`),
        type: "hours",
        based_on: "per_person",
        cost: hours,
        resets: "monthly",
        start_date: daysAgo(30),
        notify_at_pct: 90,
        notify_project_members: true,
        created_at: daysAgo(30),
        created_by: stableId("member.owner"),
        updated_by: stableId("member.engmgr"),
      }),
    ),
  );

  const teamProjects = cap(
    projectDefs.flatMap((p) => [
      tag({
        id: stableId(`tp.${p.teamKey}.${p.key}`),
        team_id: stableId(`team.${p.teamKey}`),
        project_id: stableId(`project.${p.key}`),
        assigned_at: daysAgo(50),
        assigned_by: stableId("member.engmgr"),
      }),
    ]),
  );

  const clientProjects = cap(
    [
      ...projectDefs.filter((p) => p.clientKey).map((p) => ({
        clientKey: p.clientKey,
        projectKey: p.key,
      })),
      { clientKey: "willow", projectKey: "design-system" },
    ].map((link) =>
      tag({
        id: stableId(`cp.${link.clientKey}.${link.projectKey}`),
        client_id: stableId(`client.${link.clientKey}`),
        project_id: stableId(`project.${link.projectKey}`),
        assigned_by: stableId("member.po"),
        assigned_at: daysAgo(70),
      }),
    ),
  );

  // ─── Tasks (20) — 2 per project, all status+priority combos, wide date spread ─

  const taskDefs = [
    // atlas-fleet
    {
      key: "atlas-1", project: "atlas-fleet",
      title: "Instrument GPS ingest pipeline for 12 regional hubs",
      description: "Wire Kafka consumers to normalize telematics events, enrich with depot metadata, and persist ETA snapshots for the operations command center. Include dead-letter handling and replay tooling.",
      status: "in_progress", priority: "high",   assignee: "be",     dueDays: 12,  startDaysAgo: 21, duration: 240,
    },
    {
      key: "atlas-2", project: "atlas-fleet",
      title: "Build hub-level ETA drift alerting dashboard",
      description: "Ops wants ETA alerts grouped by hub rather than driver. Build real-time stream aggregation and dashboard widgets with configurable thresholds.",
      status: "todo",        priority: "medium", assignee: null,     dueDays: 25,  startDaysAgo: 5,  duration: 120,
    },
    // horizon-replatform
    {
      key: "horizon-1", project: "horizon-replatform",
      title: "Migrate checkout flow to composable cart service",
      description: "Replace monolithic cart endpoints with the new pricing engine integration. Validate tax, promo, and loyalty stacks against Horizon's peak-load test harness.",
      status: "in_review",   priority: "urgent", assignee: "fe",     dueDays: 5,   startDaysAgo: 18, duration: 180,
    },
    {
      key: "horizon-2", project: "horizon-replatform",
      title: "Load-test checkout under 5k RPS synthetic traffic",
      description: "Run k6 load profile simulating Black Friday throughput. Identify bottlenecks in cart service and downstream inventory calls.",
      status: "todo",        priority: "high",   assignee: "qa",     dueDays: 18,  startDaysAgo: 3,  duration: 90,
    },
    // summit-portal
    {
      key: "summit-1", project: "summit-portal",
      title: "Implement SOX-grade export watermarking for document vault",
      description: "Every bulk export must embed user, timestamp, and matter ID. Block exports when client budget notify threshold is exceeded without manager approval.",
      status: "blocked",     priority: "urgent", assignee: "be",     dueDays: -3,  startDaysAgo: 25, duration: 120,
    },
    {
      key: "summit-2", project: "summit-portal",
      title: "Add audit trail export pagination for large matter sets",
      description: "Exports > 50k rows currently time out. Implement cursor-based pagination and async job queue with email notification on completion.",
      status: "in_progress", priority: "high",   assignee: "qa",     dueDays: 10,  startDaysAgo: 14, duration: 160,
    },
    // nova-hipaa
    {
      key: "nova-1", project: "nova-hipaa",
      title: "Map audit log retention policies to Nova BAA exhibit B",
      description: "Legal requires 7-year cold storage with break-glass access. Blocked pending counsel markup on automated redaction rules for clinician notes.",
      status: "blocked",     priority: "high",   assignee: "qa",     dueDays: -7,  startDaysAgo: 30, duration: 90,
    },
    {
      key: "nova-2", project: "nova-hipaa",
      title: "Build PHI redaction preview UI for compliance team",
      description: "Compliance reviewers need to preview redacted audit exports before they leave the system. Build side-by-side diff view.",
      status: "todo",        priority: "medium", assignee: "ux",     dueDays: 35,  startDaysAgo: 2,  duration: 75,
    },
    // pine-cms
    {
      key: "pine-1", project: "pine-cms",
      title: "Build rights-expiry scheduler for licensed asset library",
      description: "Short description for UI clipping tests.",
      status: "todo",        priority: "medium", assignee: "ux",     dueDays: 21,  startDaysAgo: 7,  duration: 60,
    },
    {
      key: "pine-2", project: "pine-cms",
      title: "DRM vendor integration — token provisioning API",
      description: "Legal cleared the vendor. Wire the rights management token endpoint into the content delivery pipeline and add retry/fallback logic.",
      status: "in_progress", priority: "high",   assignee: "fe",     dueDays: 14,  startDaysAgo: 10, duration: 200,
    },
    // design-system
    {
      key: "design-1", project: "design-system",
      title: "Publish accessible focus-ring tokens across React and Flutter kits",
      description: "Document contrast ratios, motion-reduced variants, and keyboard traversal patterns. Ship Storybook examples consumed by Horizon and Pine squads.",
      status: "done",        priority: "medium", assignee: "fe",     dueDays: -14, startDaysAgo: 45, duration: 300,
    },
    {
      key: "design-2", project: "design-system",
      title: "Fix tooltip truncation in data-table density mode",
      description: "Small intern task — good for verifying low-priority styling regressions in compact table mode.",
      status: "done",        priority: "low",    assignee: "intern", dueDays: -2,  startDaysAgo: 8,  duration: 30,
    },
    // ridge-iot
    {
      key: "ridge-1", project: "ridge-iot",
      title: "Calibrate anomaly detection thresholds for transformer heat maps",
      description: "Field engineers reported false positives during heat waves. Tune models using Q2 sensor corpus and validate with Ridge ops.",
      status: "in_progress", priority: "low",    assignee: "be",     dueDays: 18,  startDaysAgo: 12, duration: 150,
    },
    {
      key: "ridge-2", project: "ridge-iot",
      title: "Add per-sensor override controls to alerting rule editor",
      description: "Ops needs to suppress alerts on known-noisy sensors without disabling the whole hub. Implement sensor-level exception list in the rule editor.",
      status: "in_review",   priority: "medium", assignee: "fe",     dueDays: 9,   startDaysAgo: 6,  duration: 80,
    },
    // cedar-discovery
    {
      key: "cedar-1", project: "cedar-discovery",
      title: "OCR pipeline: privilege log auto-tagging for opposing counsel productions",
      description: "Medium-length work item exercising table layout with multi-line descriptions and mixed status chips in the tasks breakdown grid.",
      status: "todo",        priority: "low",    assignee: "qa",     dueDays: 30,  startDaysAgo: 4,  duration: 45,
    },
    {
      key: "cedar-2", project: "cedar-discovery",
      title: "Implement privilege model partner review workflow",
      description: "Partner review must approve auto-tags before export. Build approval queue with email notifications and audit trail.",
      status: "in_review",   priority: "medium", assignee: "be",     dueDays: 15,  startDaysAgo: 9,  duration: 110,
    },
    // mobile-payments
    {
      key: "mobile-1", project: "mobile-payments",
      title: "Complete Apple Pay merchant token provisioning in sandbox",
      description: "Coordinate with Horizon PCI assessor for penetration test window. Android Wallet parity tracked separately.",
      status: "in_progress", priority: "high",   assignee: "fe",     dueDays: 9,   startDaysAgo: 15, duration: 200,
    },
    {
      key: "mobile-2", project: "mobile-payments",
      title: "Android Wallet — parity with iOS payment sheet",
      description: "Reach feature parity with the iOS Apple Pay flow. Implement Google Pay payment sheet and handle tokenization differences.",
      status: "todo",        priority: "medium", assignee: null,     dueDays: 42,  startDaysAgo: 1,  duration: 160,
    },
    // Extra tasks for board view column density (in_review + blocked)
    {
      key: "extra-blocked-1", project: "summit-portal",
      title: "Unblock legal sign-off on audit export watermark spec",
      description: "Compliance requested additional approval step before exports go live. Blocked on policy ID publication by legal ops.",
      status: "blocked",     priority: "urgent", assignee: "po",     dueDays: -1,  startDaysAgo: 20, duration: 60,
    },
    {
      key: "extra-review-1", project: "atlas-fleet",
      title: "Validate hub ETA snapshot schema against ops API contract",
      description: "Ops team provided updated schema v2. Validate against current snapshot service and resolve field name drifts.",
      status: "in_review",   priority: "low",    assignee: "engmgr", dueDays: 7,   startDaysAgo: 11, duration: 50,
    },
  ];

  const tasks = cap(
    taskDefs.map((t, i) => {
      const proj = projectDefs.find((p) => p.key === t.project);
      const teamKey = proj?.teamKey ?? "platform";
      return tag({
        id: stableId(`task.${t.key}`),
        project_id: stableId(`project.${t.project}`),
        team_id: stableId(`team.${teamKey}`),
        title: t.title,
        description: t.description,
        status: t.status,
        priority: t.priority,
        order_index: i,
        duration_minutes: t.duration,
        assigned_to: t.assignee ? stableId(`member.${t.assignee}`) : null,
        start_date: daysAgo(t.startDaysAgo),
        due_date: t.dueDays >= 0 ? daysAhead(t.dueDays) : daysAgo(-t.dueDays),
        created_at: daysAgo(t.startDaysAgo + 5),
        updated_at: now,
        created_by: stableId("member.engmgr"),
        updated_by: t.assignee ? stableId(`member.${t.assignee}`) : stableId("member.engmgr"),
      });
    }),
    MAX_EXTENDED,
  );

  // ─── Task subtasks (20) ────────────────────────────────────────────────────

  const taskSubtasks = cap(
    [
      ["horizon-1",       "Validate tax engine parity on mixed carts",            true ],
      ["horizon-1",       "Load-test checkout under 5k RPS synthetic traffic",    false],
      ["summit-1",        "Legal review of watermark specification",               false],
      ["summit-1",        "Implement watermark injection in export service",       false],
      ["nova-1",          "Export sample audit logs for counsel",                  true ],
      ["nova-1",          "Document cold-storage break-glass access procedure",    false],
      ["design-1",        "Contrast audit on dark-mode focus rings",               true ],
      ["design-1",        "Flutter golden tests for tooltip component",            true ],
      ["atlas-1",         "Provision staging Kafka topics",                        true ],
      ["atlas-1",         "Dashboard widgets for hub-level ETA drift",             false],
      ["mobile-1",        "Submit Apple Pay certification packet",                 false],
      ["mobile-1",        "PCI assessor penetration test sign-off",               false],
      ["cedar-1",         "Sample 500-page OCR accuracy benchmark",               false],
      ["cedar-2",         "Build partner review email notification template",      false],
      ["pine-2",          "Wire DRM token provisioning endpoint",                  true ],
      ["pine-2",          "Add retry + fallback for DRM token failures",           false],
      ["ridge-1",         "Re-run anomaly model on Q2 sensor corpus",             true ],
      ["ridge-2",         "Write sensor override exception list schema",           false],
      ["summit-2",        "Implement cursor-based pagination for bulk exports",    false],
      ["horizon-2",       "Write k6 load profile matching Black Friday pattern",   false],
    ].map(([taskKey, title, completed], i) =>
      tag({
        id: stableId(`subtask.${taskKey}.${i}`),
        task_id: stableId(`task.${taskKey}`),
        title,
        completed,
        order_index: i % 4,
        created_at: daysAgo(10 - (i % 8)),
        created_by: stableId("member.engmgr"),
        updated_by: stableId("member.fe"),
      }),
    ),
    MAX_EXTENDED,
  );

  // ─── Task comments (20) ───────────────────────────────────────────────────

  const taskComments = cap(
    [
      ["summit-1",        "Compliance requested an additional approval step before exports — blocking until policy ID is published."],
      ["nova-1",          "Counsel returned BAA v4 with redlines; engineering paused ingest workstreams."],
      ["horizon-1",       "Staging cart service passed Horizon UAT except loyalty double-dip edge case."],
      ["atlas-1",         "Ops wants ETA alerts grouped by hub, not by driver — scope discussion next sprint."],
      ["pine-1",          "Legal cleared DRM vendor; UX can proceed with expiry notifications."],
      ["mobile-1",        "PCI window confirmed for 6/12 — no production deploys that week."],
      ["ridge-1",         "False positive rate down 18% after threshold tuning."],
      ["design-1",        "Shipped v3.2.0 to internal consumers — breaking change: renamed `--vt-focus` token."],
      ["cedar-1",         "Privilege model needs partner review before auto-tagging goes live."],
      ["design-2",        "Merged — thanks for catching the regression in compact table mode."],
      ["summit-2",        "Async export job queue MVP merged to staging — testing with 80k row set."],
      ["horizon-2",       "k6 load profile ready; scheduling run with SRE team next Monday."],
      ["nova-2",          "PHI redaction preview design approved by compliance officer."],
      ["atlas-2",         "Hub dashboard widget wireframes shared with ops — feedback due Friday."],
      ["pine-2",          "DRM token endpoint integrated; rate-limit handling added."],
      ["ridge-2",         "Sensor override schema merged; UI implementation in progress."],
      ["cedar-2",         "Partner review workflow approved by legal; building email templates."],
      ["mobile-2",        "Android tokenization differs from iOS — need Google Pay SDK update first."],
      ["extra-blocked-1", "Policy ID still pending from legal ops — no ETA from compliance."],
      ["extra-review-1",  "Schema v2 diff reviewed; 3 field renames confirmed with ops API team."],
    ].map(([taskKey, body], i) =>
      tag({
        id: stableId(`comment.${taskKey}.${i}`),
        task_id: stableId(`task.${taskKey}`),
        body,
        created_at: daysAgo(5 - (i % 5)),
        created_by: stableId(`member.${i % 2 === 0 ? "engmgr" : "po"}`),
        updated_by: stableId(`member.${i % 2 === 0 ? "engmgr" : "po"}`),
      }),
    ),
    MAX_EXTENDED,
  );

  // ─── Task attachments (20) ────────────────────────────────────────────────

  const taskAttachments = cap(
    [
      ["horizon-1",       "Horizon-Replatform-Checkout-Architecture-v2.pdf"     ],
      ["summit-1",        "Summit-SOX-Export-Watermark-Spec.docx"               ],
      ["nova-1",          "Nova-BAA-Exhibit-B-Redlines.pdf"                     ],
      ["atlas-1",         "Atlas-Telematics-Schema-2025.xlsx"                   ],
      ["pine-1",          "Pine-Rights-Matrix-Sample.csv"                       ],
      ["design-1",        "Design-System-3.0-Token-Reference.pdf"               ],
      ["ridge-1",         "Ridge-Sensor-Calibration-Report-Q2.pdf"              ],
      ["mobile-1",        "Apple-Pay-Certification-Checklist.pdf"               ],
      ["cedar-1",         "Cedar-Privilege-Log-UI-Mockups.fig"                  ],
      ["atlas-2",         "Hub-ETA-Alert-Wireframes.png"                        ],
      ["summit-2",        "Summit-Export-Pagination-Tech-Spec.pdf"              ],
      ["horizon-2",       "k6-Black-Friday-Load-Profile.json"                   ],
      ["nova-2",          "PHI-Redaction-Preview-Mockup.fig"                    ],
      ["pine-2",          "DRM-Token-API-Integration-Guide.pdf"                 ],
      ["ridge-2",         "Sensor-Override-Schema-v1.yaml"                      ],
      ["cedar-2",         "Partner-Review-Workflow-Diagram.png"                 ],
      ["mobile-2",        "Google-Pay-SDK-Migration-Notes.md"                   ],
      ["extra-blocked-1", "Compliance-Policy-Draft-v3.docx"                     ],
      ["extra-review-1",  "Atlas-Schema-v2-Diff-Report.xlsx"                    ],
      ["design-2",        "Tooltip-Density-Mode-Bug-Recording.mp4"              ],
    ].map(([taskKey, fileName], i) =>
      tag({
        id: stableId(`attach.${taskKey}.${i}`),
        task_id: stableId(`task.${taskKey}`),
        file_url: `https://variant-test.local/files/${encodeURIComponent(fileName)}`,
        file_name: fileName,
        uploaded_at: daysAgo(8 - (i % 6)),
        uploaded_by: stableId(`member.${["fe", "be", "qa", "ux"][i % 4]}`),
      }),
    ),
    MAX_EXTENDED,
  );

  // ─── Invites (10, varied statuses) ─────────────────────────────────────────

  const invites = cap(
    [
      { key: "pending-fe",         email: "candidate.fe@variant-test.local",       status: "pending",         role: "Employee", note: "Senior React hire — Platform squad",   pay: 85  },
      { key: "pending-po",         email: "contract.po@variant-test.local",        status: "pending_signup",  role: "Manager",  note: "Fractional PO for Summit program",     pay: 100 },
      { key: "expired-viewer",     email: "expired.viewer@variant-test.local",     status: "expired",         role: "Viewer"                                                        },
      { key: "accepted-be",        email: "joined.backend@variant-test.local",     status: "accepted",        role: "Employee",                                               pay: 78  },
      { key: "open-mobile",        email: "open.mobile@variant-test.local",        status: "pending",         role: "Employee", kind: "open_link"                                    },
      { key: "bulk-1",             email: "onboarding.batch1@variant-test.local",  status: "pending",         role: "User"                                                          },
      { key: "bulk-2",             email: "onboarding.batch2@variant-test.local",  status: "pending_signup",  role: "User"                                                          },
      { key: "highpay-contractor", email: "staff.eng@variant-test.local",          status: "pending",         role: "Employee",                                               pay: 125 },
      { key: "client-viewer",      email: "stakeholder@horizon-retail.com",        status: "expired",         role: "Viewer"                                                        },
      { key: "intern-fall",        email: "fall.intern@variant-test.local",        status: "pending",         role: "User",                                                   pay: 32  },
    ].map((inv, i) =>
      tag({
        id: stableId(`invite.${inv.key}`),
        email: inv.email,
        role_id: stableId(`role.${inv.role.toLowerCase().replace(/\s+/g, "")}`),
        role_name: inv.role,
        invite_token: crypto.randomBytes(16).toString("hex"),
        invite_kind: inv.kind ?? "email",
        project_ids_csv: `${stableId("project.horizon-replatform")},${stableId("project.atlas-fleet")}`,
        pay_rate: inv.pay ?? 55,
        weekly_limit: "40h",
        currency: "USD",
        status: inv.status,
        sent_at: daysAgo(18 - i),
        accepted_at: inv.status === "accepted" ? daysAgo(4) : null,
        created_by: stableId("member.po"),
        updated_by: stableId("member.po"),
        managers_notes: inv.note ?? "",
      }),
    ),
  );

  const inviteProjects = invites.map((inv, idx) => {
    const pk = ["horizon-replatform", "atlas-fleet", "summit-portal", "nova-hipaa", "pine-cms", "ridge-iot", "cedar-discovery", "mobile-payments", "design-system", "atlas-fleet"][idx];
    return tag({
      id: stableId(`inviteproj.${inv.id}.${pk}`),
      invite_id: inv.id,
      project_id: stableId(`project.${pk}`),
      created_by: stableId("member.po"),
    });
  });

  // ─── Members field data (10) ───────────────────────────────────────────────

  const membersFieldData = [
    ["jobTitle",        "Product Owner"                       ],
    ["jobTitle",        "Senior Frontend Engineer"            ],
    ["department",      "Engineering"                         ],
    ["department",      "Product"                             ],
    ["employmentType",  "FTE - salary (full-time employee)"   ],
    ["employmentType",  "Contractor - hourly"                 ],
    ["taxType",         "W-2"                                 ],
    ["taxType",         "1099"                                ],
    ["jobTitle",        "QA Lead"                             ],
    ["department",      "Client Services"                     ],
  ].map(([type, label], pos) =>
    tag({
      id: stableId(`mfd.org.${type}.${pos}`),
      type,
      label,
      position: pos,
      memberDocId: "",
      created_by: stableId("member.owner"),
    }),
  );

  // ─── Collections registry ──────────────────────────────────────────────────

  const collections = {
    roles,
    job_titles: jobTitles,
    departments,
    job_types: jobTypes,
    tax_types: taxTypes,
    members,
    member_presence: memberPresence,
    member_roles: memberRoles,
    employment,
    pay_rates: payRates,
    time_settings: timeSettings,
    limits,
    member_onboarding: memberOnboarding,
    member_relationships: memberRelationships,
    teams,
    team_members: teamMembers,
    clients,
    client_budgets: clientBudgets,
    client_invoicing: clientInvoicing,
    projects,
    project_members: projectMembers,
    project_budgets: projectBudgets,
    project_member_limits: projectMemberLimits,
    team_projects: teamProjects,
    client_projects: clientProjects,
    tasks,
    task_subtasks: taskSubtasks,
    task_comments: taskComments,
    task_attachments: taskAttachments,
    invites,
    invite_projects: inviteProjects,
    members_field_data: membersFieldData,
  };

  const registry = [];
  for (const [collection, rows] of Object.entries(collections)) {
    for (const row of rows) {
      if (typeof row.id === "string") registry.push({ collection, id: row.id });
    }
  }

  // Validate caps — extended collections allow up to MAX_EXTENDED
  const extendedCollections = new Set([
    "tasks", "task_subtasks", "task_comments", "task_attachments",
    "project_members", "team_members", "member_relationships",
  ]);
  const overCap = Object.entries(collections).filter(([k, rows]) => {
    const limit = extendedCollections.has(k) ? MAX_EXTENDED : MAX;
    return rows.length > limit;
  });
  if (overCap.length > 0) {
    const detail = overCap.map(([k, v]) => `${k}=${v.length}`).join(", ");
    throw new Error(`Seed catalog exceeds cap: ${detail}`);
  }

  return {
    collections,
    registry,
    meta: {
      seedTag: SEED_TAG,
      seedVersion: SEED_VERSION,
      maxPerCollection: MAX,
      maxExtended: MAX_EXTENDED,
      counts: Object.fromEntries(Object.entries(collections).map(([k, v]) => [k, v.length])),
    },
  };
}
