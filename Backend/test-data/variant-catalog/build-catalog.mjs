import crypto from "node:crypto";
import { SEED_TAG, SEED_VERSION, stableId } from "../lib/stable-id.mjs";

const now = new Date();
const daysAgo = (n) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);
const daysAhead = (n) => new Date(now.getTime() + n * 24 * 60 * 60 * 1000);

function tag(extra = {}) {
  return { _seedTag: SEED_TAG, _seedVersion: SEED_VERSION, ...extra };
}

const TASK_STATUSES = ["todo", "in_progress", "in_review", "blocked", "done"];
const TASK_PRIORITIES = ["low", "medium", "high", "urgent"];
const TASK_TITLE_STEMS = [
  "Scope and estimate",
  "Implement core flow",
  "Write integration tests",
  "Client demo prep",
  "Performance profiling",
  "Security review",
  "Documentation update",
  "Bug bash follow-up",
  "Deploy to staging",
  "Rollback plan",
  "Accessibility pass",
  "Analytics instrumentation",
];

/** @param {Array<{ parent: string, child: string, type?: string, projects?: string[] }>} specs */
function buildRelationshipEdges(specs) {
  return specs.map((edge, i) =>
    tag({
      id: stableId(`rel.${edge.parent}.${edge.child}`),
      parent_member_id: stableId(`member.${edge.parent}`),
      child_member_id: stableId(`member.${edge.child}`),
      relationship_type: edge.type ?? "invite",
      projects: (edge.projects ?? []).map((p) => stableId(`project.${p}`)),
      created_at: daysAgo(120 - (i % 80)),
      created_by: stableId("member.owner"),
    }),
  );
}

/**
 * @param {string} projKey
 * @param {string[]} memberKeys
 * @param {string[]} roles
 */
function buildProjectMemberRows(projKey, memberKeys, roles) {
  const projectId = stableId(`project.${projKey}`);
  return memberKeys.map((mk, i) =>
    tag({
      id: stableId(`pm.${projKey}.${mk}`),
      project_id: projectId,
      member_id: stableId(`member.${mk}`),
      project_role: roles[i] ?? "member",
      assigned_at: daysAgo(45 - (i % 20)),
      assigned_by: stableId("member.admin"),
      updated_by: stableId("member.admin"),
    }),
  );
}

/**
 * @param {string} teamKey
 * @param {string[]} memberKeys
 * @param {string[]} leadKeys
 */
function buildTeamMemberRows(teamKey, memberKeys, leadKeys) {
  const teamId = stableId(`team.${teamKey}`);
  return memberKeys.map((mk) =>
    tag({
      id: stableId(`tm.${teamKey}.${mk}`),
      team_id: teamId,
      member_id: stableId(`member.${mk}`),
      is_lead: leadKeys.includes(mk),
      joined_at: daysAgo(55),
      assigned_by: stableId("member.admin"),
      updated_by: stableId("member.admin"),
    }),
  );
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
    employee_id: extras.employeeId ?? `EMP-${key.toUpperCase()}`,
    ip_address: extras.ip ?? "192.168.1.10",
    status,
    role_id: roleId,
    role: roleName,
    pay_rate: extras.payRate ?? 45,
    weekly_limit: extras.weeklyLimit ?? "40h",
    date_added: extras.dateAdded ?? daysAgo(extras.daysAgo ?? 30),
    created_by: stableId("member.owner"),
    updated_by: stableId("member.owner"),
    updated_at: now,
    firebase_uid: extras.firebaseUid ?? "",
  });
}

/**
 * Full variant dataset for People, Profile, and Projects Desktop UI.
 * @returns {{ collections: Record<string, Array<Record<string, unknown>>>, ids: Record<string, string> }}
 */
export function buildCatalog() {
  const ids = {
    owner: stableId("member.owner"),
    admin: stableId("member.admin"),
  };

  const roles = [
    { key: "owner", name: "Owner" },
    { key: "superadmin", name: "SuperAdmin" },
    { key: "admin", name: "Admin" },
    { key: "manager", name: "Manager" },
    { key: "supermanager", name: "SuperManager" },
    { key: "employee", name: "Employee" },
    { key: "viewer", name: "Viewer" },
    { key: "client", name: "Client" },
    { key: "user", name: "User" },
  ].map((r) =>
    tag({
      id: stableId(`role.${r.key}`),
      name: r.name,
      description: `${r.name} role (variant test data)`,
      created_at: daysAgo(90),
      created_by: stableId("member.owner"),
      updated_by: stableId("member.owner"),
    }),
  );

  const lookup = (collection, prefix, names) =>
    names.map((name, i) =>
      tag({
        id: stableId(`${prefix}.${i}`),
        name,
        list_ranking: String(i + 1),
        created_at: daysAgo(60),
        created_by: stableId("member.owner"),
        updated_by: stableId("member.owner"),
      }),
    );

  const jobTitles = lookup("job_titles", "jobtitle", [
    "Intern / Entry level",
    "Junior Developer",
    "Intermediate Engineer",
    "Senior Engineer",
    "Lead / Principal",
  ]);
  const departments = lookup("departments", "dept", [
    "Support / ancillary",
    "Operations",
    "Engineering",
    "Product",
    "Executive / leadership",
  ]);
  const jobTypes = lookup("job_types", "jobtype", ["Full-time", "Part-time", "Contractor", "Intern"]);
  const taxTypes = lookup("tax_types", "taxtype", ["W-2", "1099", "Exempt"]);

  const members = [
    memberRow("owner", "Olivia", "Owner", "owner@variant-test.local", "Owner", "active", {
      payRate: 0,
      weeklyLimit: "No limit",
      daysAgo: 400,
      ip: "10.0.0.1",
    }),
    memberRow("superadmin", "Sam", "SuperAdmin", "superadmin@variant-test.local", "SuperAdmin", "active", {
      payRate: 95,
      daysAgo: 350,
    }),
    memberRow("admin", "Alex", "Admin", "admin@variant-test.local", "Admin", "active", {
      payRate: 85,
      daysAgo: 300,
    }),
    memberRow("manager1", "Morgan", "Manager", "morgan.manager@variant-test.local", "Manager", "active", {
      payRate: 72,
      weeklyLimit: "45h",
      daysAgo: 200,
    }),
    memberRow("manager2", "Jordan", "Manager", "jordan.manager@variant-test.local", "Manager", "active", {
      payRate: 70,
      daysAgo: 180,
    }),
    memberRow("supermanager", "Skyler", "SuperManager", "skyler.sm@variant-test.local", "SuperManager", "active", {
      payRate: 78,
      daysAgo: 160,
    }),
    memberRow("emp1", "Taylor", "Nguyen", "taylor.nguyen@variant-test.local", "Employee", "active", {
      payRate: 55,
      weeklyLimit: "40h",
      daysAgo: 120,
      phone: "+1-555-0101",
    }),
    memberRow("emp2", "Riley", "Chen", "riley.chen@variant-test.local", "Employee", "active", {
      payRate: 52,
      daysAgo: 100,
    }),
    memberRow("emp3", "Casey", "Patel", "casey.patel@variant-test.local", "Employee", "active", {
      payRate: 48,
      daysAgo: 80,
    }),
    memberRow("emp4", "Jamie", "Brooks", "jamie.brooks@variant-test.local", "Employee", "inactive", {
      payRate: 50,
      daysAgo: 60,
    }),
    memberRow("viewer1", "Quinn", "Reed", "quinn.reed@variant-test.local", "Viewer", "active", {
      payRate: 0,
      weeklyLimit: "20h",
      daysAgo: 90,
    }),
    memberRow("viewer2", "Avery", "Lopez", "avery.lopez@variant-test.local", "Viewer", "paused", {
      payRate: 0,
      daysAgo: 70,
    }),
    memberRow("client1", "Blake", "Horizon", "blake@horizon-retail.test", "Client", "active", {
      payRate: 0,
      daysAgo: 150,
      employeeId: "CLI-HORIZON",
    }),
    memberRow("client2", "Drew", "Summit", "drew@summit-finance.test", "Client", "active", {
      payRate: 0,
      daysAgo: 140,
    }),
    memberRow("client3", "Emery", "Nova", "emery@nova-health.test", "Client", "active", { daysAgo: 130 }),
    memberRow("client_unlinked", "Finley", "Unlinked", "finley.unlinked@variant-test.local", "Client", "active", {
      daysAgo: 20,
      employeeId: "CLI-UNLINKED",
    }),
    memberRow("user1", "Harper", "Wells", "harper.wells@variant-test.local", "User", "active", {
      payRate: 42,
      daysAgo: 50,
    }),
    memberRow("user2", "Reese", "Grant", "reese.grant@variant-test.local", "User", "active", {
      payRate: 40,
      daysAgo: 40,
    }),
    // --- Expanded org (deep tree, squads, contractors) ---
    memberRow("manager3", "Riley", "North", "riley.north@variant-test.local", "Manager", "active", {
      payRate: 74,
      daysAgo: 175,
    }),
    memberRow("manager4", "Cameron", "South", "cameron.south@variant-test.local", "Manager", "active", {
      payRate: 73,
      daysAgo: 170,
    }),
    memberRow("lead.platform", "Devon", "Platform", "devon.platform@variant-test.local", "Employee", "active", {
      payRate: 68,
      weeklyLimit: "45h",
      daysAgo: 110,
    }),
    memberRow("lead.finance", "Sage", "Whitfield", "sage.whitfield@variant-test.local", "Employee", "active", {
      payRate: 66,
      daysAgo: 105,
    }),
    memberRow("lead.ops", "River", "Marsh", "river.marsh@variant-test.local", "Employee", "active", {
      payRate: 64,
      daysAgo: 100,
    }),
    memberRow("lead.mobile", "Blair", "Stone", "blair.stone@variant-test.local", "Employee", "active", {
      payRate: 62,
      daysAgo: 95,
    }),
    memberRow("emp5", "Dakota", "Kim", "dakota.kim@variant-test.local", "Employee", "active", { payRate: 58, daysAgo: 85 }),
    memberRow("emp6", "Hayden", "Okafor", "hayden.okafor@variant-test.local", "Employee", "active", { payRate: 56, daysAgo: 82 }),
    memberRow("emp7", "Logan", "Santos", "logan.santos@variant-test.local", "Employee", "active", { payRate: 54, daysAgo: 78 }),
    memberRow("emp8", "Parker", "Ibrahim", "parker.ibrahim@variant-test.local", "Employee", "active", { payRate: 53, daysAgo: 75 }),
    memberRow("emp9", "Rowan", "Mehta", "rowan.mehta@variant-test.local", "Employee", "active", { payRate: 51, daysAgo: 72 }),
    memberRow("emp10", "Sydney", "Fischer", "sydney.fischer@variant-test.local", "Employee", "paused", {
      payRate: 50,
      daysAgo: 68,
    }),
    memberRow("emp11", "Charlie", "Dubois", "charlie.dubois@variant-test.local", "Employee", "active", { payRate: 49, daysAgo: 65 }),
    memberRow("emp12", "Jesse", "Walsh", "jesse.walsh@variant-test.local", "Employee", "inactive", { payRate: 47, daysAgo: 62 }),
    memberRow("emp.s1.1", "Alexis", "Cole", "alexis.cole@variant-test.local", "Employee", "active", { payRate: 46, daysAgo: 55 }),
    memberRow("emp.s1.2", "Morgan", "Hayes", "morgan.hayes.s1@variant-test.local", "Employee", "active", { payRate: 45, daysAgo: 52 }),
    memberRow("emp.s1.3", "Jordan", "Pike", "jordan.pike@variant-test.local", "Employee", "active", { payRate: 44, daysAgo: 50 }),
    memberRow("emp.s2.1", "Riley", "Nash", "riley.nash@variant-test.local", "Employee", "active", { payRate: 43, daysAgo: 48 }),
    memberRow("emp.s2.2", "Casey", "Voss", "casey.voss@variant-test.local", "Employee", "active", { payRate: 42, daysAgo: 46 }),
    memberRow("emp.s3.1", "Taylor", "Banks", "taylor.banks@variant-test.local", "Employee", "active", { payRate: 41, daysAgo: 44 }),
    memberRow("intern1", "Sam", "Intern", "sam.intern@variant-test.local", "User", "active", { payRate: 22, weeklyLimit: "20h", daysAgo: 30 }),
    memberRow("intern2", "Jo", "Trainee", "jo.trainee@variant-test.local", "User", "active", { payRate: 20, weeklyLimit: "20h", daysAgo: 25 }),
    memberRow("contractor1", "Kit", "Freelance", "kit.freelance@variant-test.local", "User", "active", {
      payRate: 85,
      weeklyLimit: "30h",
      daysAgo: 35,
    }),
    memberRow("contractor2", "Remy", "Agency", "remy.agency@variant-test.local", "User", "active", {
      payRate: 90,
      weeklyLimit: "25h",
      daysAgo: 28,
    }),
    memberRow("viewer3", "Lane", "Observer", "lane.observer@variant-test.local", "Viewer", "active", { payRate: 0, daysAgo: 45 }),
    memberRow("user3", "Drew", "Analyst", "drew.analyst@variant-test.local", "User", "active", { payRate: 38, daysAgo: 22 }),
  ];

  const memberPresence = members.map((m, i) => {
    const statuses = ["online", "idle", "offline", "online", "offline"];
    const tracking = statuses[i % statuses.length];
    return tag({
      id: m.id,
      member_id: m.id,
      tracking_status: tracking,
      last_presence_at: daysAgo(i % 5),
      profile_linked_records_at: daysAgo(10),
    });
  });

  const memberRoles = members.map((m) =>
    tag({
      id: stableId(`memberrole.${m.id}`),
      member_id: m.id,
      role_id: m.role_id,
      assigned_at: m.date_added,
      assigned_by: stableId("member.owner"),
    }),
  );

  const employment = members
    .filter((m) => m.role !== "Client")
    .map((m, i) =>
      tag({
        id: stableId(`employment.${m.id}`),
        member_id: m.id,
        job_title_id: jobTitles[i % jobTitles.length].id,
        department_id: departments[i % departments.length].id,
        job_type_id: jobTypes[i % jobTypes.length].id,
        tax_type_id: taxTypes[i % taxTypes.length].id,
        work_address: `${100 + i} Market Street, Suite ${200 + i}`,
        mailing_address: i % 2 === 0,
        employment_type: i % 2 === 0 ? "FTE - salary (full-time employee)" : "Contractor - hourly",
        employed_through: "Direct - hired by us",
        workplace_model: ["Hybrid", "Remote", "In-office"][i % 3],
        pct_in_office: i % 3 === 2 ? 80 : 40,
        pct_remote: i % 3 === 1 ? 100 : 60,
        tax_info: "Standard withholding",
        account_code: `GL-${1000 + i}`,
        currency: "USD",
        start_date: daysAgo(200 + i),
        end_date: null,
        termination_reason: "",
        employment_comments: i % 4 === 0 ? "Variant seed — full employment profile." : "",
        created_by: stableId("member.owner"),
        updated_by: stableId("member.owner"),
        updated_at: now,
      }),
    );

  const payRates = members
    .filter((m) => Number(m.pay_rate) > 0)
    .map((m) =>
      tag({
        id: stableId(`payrate.${m.id}`),
        member_id: m.id,
        type: "hourly",
        rate: m.pay_rate,
        currency: "USD",
        pay_period: "hour",
        require_timesheet_approval: m.role === "Employee",
        effective_date: daysAgo(90),
        status: "active",
        note: "",
        created_by: stableId("member.owner"),
        updated_by: stableId("member.owner"),
      }),
    );

  const timeSettings = members.map((m, i) =>
    tag({
      id: stableId(`timesettings.${m.id}`),
      member_id: m.id,
      able_to_track_time: m.status === "active",
      keep_idle_time: i % 2 === 0 ? "yes" : "no",
      idle_timeout: "5m",
      modify_time: i % 3 === 0 ? "yes" : "no",
      require_approval: m.role === "Employee" && i % 2 === 0,
      work_days: [1, 2, 3, 4, 5],
      disable_tracking_specific_days: i % 5 === 0,
      updated_by: stableId("member.owner"),
    }),
  );

  const limits = [];
  for (const m of members) {
    limits.push(
      tag({
        id: stableId(`limit.weekly.${m.id}`),
        member_id: m.id,
        limit_type: "weekly",
        value: m.weekly_limit === "No limit" ? 0 : 40,
        updated_by: stableId("member.owner"),
        updated_at: now,
      }),
    );
    limits.push(
      tag({
        id: stableId(`limit.daily.${m.id}`),
        member_id: m.id,
        limit_type: "daily",
        value: 8,
        updated_by: stableId("member.owner"),
        updated_at: now,
      }),
    );
  }

  const memberOnboarding = members.slice(0, 28).map((m, i) => {
    const created = i % 4 !== 3;
    const downloaded = created && i % 3 !== 2;
    const tracked = downloaded && i % 2 === 0;
    return tag({
      id: stableId(`onboarding.${m.id}`),
      member_id: m.id,
      invite_id: "",
      created_account: created,
      created_account_at: created ? daysAgo(20 - i) : null,
      downloaded_app: downloaded,
      downloaded_app_at: downloaded ? daysAgo(15 - i) : null,
      tracked_time: tracked,
      tracked_time_at: tracked ? daysAgo(10 - i) : null,
      last_reminder_sent_at: i % 5 === 0 ? daysAgo(2) : null,
      last_reminder_sent_by: i % 5 === 0 ? stableId("member.admin") : "",
      created_at: daysAgo(25),
      created_by: stableId("member.owner"),
      updated_by: stableId("member.admin"),
      updated_at: now,
    });
  });

  const memberRelationships = buildRelationshipEdges([
    { parent: "owner", child: "superadmin", type: "admin_create" },
    { parent: "superadmin", child: "admin", type: "admin_create" },
    { parent: "admin", child: "manager1", type: "admin_create" },
    { parent: "admin", child: "manager2", type: "admin_create" },
    { parent: "admin", child: "manager3", type: "admin_create" },
    { parent: "admin", child: "manager4", type: "admin_create" },
    { parent: "admin", child: "supermanager", type: "admin_create" },
    { parent: "manager1", child: "lead.platform", type: "invite", projects: ["alpha", "theta", "epsilon"] },
    { parent: "manager1", child: "lead.finance", type: "invite", projects: ["beta", "zeta"] },
    { parent: "manager1", child: "emp1", type: "invite" },
    { parent: "manager1", child: "emp2", type: "invite" },
    { parent: "manager1", child: "emp5", type: "invite" },
    { parent: "manager2", child: "lead.ops", type: "preprovision", projects: ["gamma", "eta"] },
    { parent: "manager2", child: "emp3", type: "preprovision" },
    { parent: "manager2", child: "emp6", type: "invite" },
    { parent: "manager2", child: "emp7", type: "invite" },
    { parent: "manager2", child: "viewer2", type: "invite" },
    { parent: "manager3", child: "lead.mobile", type: "admin_create", projects: ["epsilon", "omicron"] },
    { parent: "manager3", child: "emp8", type: "invite" },
    { parent: "manager3", child: "emp9", type: "invite" },
    { parent: "manager3", child: "contractor1", type: "invite" },
    { parent: "manager4", child: "emp10", type: "invite" },
    { parent: "manager4", child: "emp11", type: "invite" },
    { parent: "manager4", child: "emp12", type: "invite" },
    { parent: "manager4", child: "contractor2", type: "invite" },
    { parent: "supermanager", child: "viewer1", type: "self_signup" },
    { parent: "supermanager", child: "viewer3", type: "invite" },
    { parent: "lead.platform", child: "emp.s1.1", type: "invite", projects: ["alpha"] },
    { parent: "lead.platform", child: "emp.s1.2", type: "invite", projects: ["alpha", "theta"] },
    { parent: "lead.platform", child: "emp.s1.3", type: "invite" },
    { parent: "lead.platform", child: "intern1", type: "preprovision" },
    { parent: "emp.s1.1", child: "intern2", type: "invite" },
    { parent: "lead.finance", child: "emp.s2.1", type: "invite", projects: ["beta"] },
    { parent: "lead.finance", child: "emp.s2.2", type: "invite", projects: ["zeta"] },
    { parent: "lead.ops", child: "emp.s3.1", type: "invite", projects: ["gamma"] },
    { parent: "lead.ops", child: "user2", type: "invite" },
    { parent: "lead.mobile", child: "user3", type: "invite" },
    { parent: "admin", child: "user1", type: "invite" },
    { parent: "user1", child: "user2", type: "invite" },
    { parent: "emp1", child: "emp4", type: "invite" },
    { parent: "emp2", child: "emp6", type: "invite" },
    { parent: "emp3", child: "emp7", type: "invite" },
    { parent: "manager1", child: "viewer1", type: "invite", projects: ["theta"] },
    { parent: "admin", child: "client1", type: "admin_create" },
    { parent: "admin", child: "client2", type: "admin_create" },
    { parent: "client1", child: "client3", type: "invite" },
  ]);

  const teams = [
    { key: "platform", name: "Platform Engineering", report: true },
    { key: "design", name: "Product Design", report: false },
    { key: "ops", name: "Client Operations", report: true },
    { key: "qa", name: "QA & Release", report: false },
    { key: "frontend", name: "Frontend Guild", report: true },
    { key: "backend", name: "Backend Services", report: true },
    { key: "mobile", name: "Mobile Apps", report: false },
    { key: "devops", name: "DevOps & SRE", report: true },
    { key: "security", name: "Security Engineering", report: false },
    { key: "data", name: "Data & Analytics", report: true },
    { key: "support", name: "Customer Support", report: false },
    { key: "saleseng", name: "Sales Engineering", report: true },
    { key: "infra", name: "Infrastructure", report: false },
    { key: "growth", name: "Growth & Marketing Tech", report: false },
    { key: "empty", name: "Bench / Unassigned", report: false },
  ].map((t) =>
    tag({
      id: stableId(`team.${t.key}`),
      name: t.name,
      schedule_weekly_report: t.report,
      created_at: daysAgo(80),
      created_by: stableId("member.owner"),
      updated_by: stableId("member.owner"),
    }),
  );

  const clientEntities = [
    { key: "horizon", member: "client1", status: "active" },
    { key: "summit", member: "client2", status: "active" },
    { key: "nova", member: "client3", status: "active" },
    { key: "atlas", member: "client1", status: "active" },
    { key: "pine", member: null, status: "active" },
    { key: "ridge", member: "client2", status: "active" },
    { key: "cedar", member: "client3", status: "active" },
    { key: "maple", member: "client1", status: "archived" },
    { key: "birch", member: "client2", status: "archived" },
    { key: "willow", member: null, status: "active" },
  ];

  const clients = clientEntities.map((c, i) =>
    tag({
      id: stableId(`client.${c.key}`),
      member_id: c.member ? stableId(`member.${c.member}`) : "",
      name: `${c.key.charAt(0).toUpperCase() + c.key.slice(1)} ${["Retail", "Finance", "Health", "Logistics", "Media", "Energy", "Legal", "Travel", "Food", "Tech"][i]} Co.`,
      street_address: `${10 + i} Commerce Blvd`,
      city: ["Austin", "Boston", "Seattle", "Denver", "Chicago", "Miami", "Portland", "Atlanta", "Phoenix", "Dallas"][i],
      state: "TX",
      zip: `7870${i}`,
      country: "USA",
      phone_number: `+1-555-20${String(i).padStart(2, "0")}`,
      email_addresses: `billing@${c.key}-variant.test`,
      status: c.status,
      created_by: stableId("member.owner"),
      updated_by: stableId("member.admin"),
      created_at: daysAgo(200 - i),
      updated_at: now,
    }),
  );

  const projectDefs = [
    { key: "alpha", name: "Variant Alpha Platform", clientKey: "horizon", status: "active", billable: true },
    { key: "beta", name: "Summit Finance Portal", clientKey: "summit", status: "active", billable: true },
    { key: "gamma", name: "Nova Health Compliance", clientKey: "nova", status: "active", billable: false },
    { key: "delta", name: "Internal R&D Sandbox", clientKey: null, status: "active", billable: false },
    { key: "epsilon", name: "Horizon Mobile Revamp", clientKey: "horizon", status: "active", billable: true },
    { key: "zeta", name: "Summit Audit Automation", clientKey: "summit", status: "active", billable: true },
    { key: "eta", name: "Nova Patient Intake", clientKey: "nova", status: "active", billable: true },
    { key: "theta", name: "Cross-client Analytics", clientKey: "atlas", status: "active", billable: true },
    { key: "iota", name: "Legacy Migration (paused)", clientKey: "summit", status: "active", billable: true },
    { key: "omicron", name: "Mobile Payments SDK", clientKey: "pine", status: "active", billable: true },
    { key: "pi", name: "Pine Media CMS", clientKey: "pine", status: "active", billable: true },
    { key: "rho", name: "Ridge Energy Dashboard", clientKey: "ridge", status: "active", billable: true },
    { key: "sigma", name: "Cedar Legal Discovery", clientKey: "cedar", status: "active", billable: false },
    { key: "tau", name: "Willow Tech Onboarding", clientKey: "willow", status: "active", billable: true },
    { key: "upsilon", name: "Atlas Logistics Hub", clientKey: "atlas", status: "active", billable: true },
    { key: "phi", name: "Horizon Loyalty Program", clientKey: "horizon", status: "active", billable: true },
    { key: "chi", name: "Summit Risk Scoring", clientKey: "summit", status: "active", billable: true },
    { key: "psi", name: "Nova Telehealth v2", clientKey: "nova", status: "active", billable: true },
    { key: "omega", name: "Internal Security Hardening", clientKey: null, status: "active", billable: false },
    { key: "nu2", name: "Design System 3.0", clientKey: null, status: "active", billable: false },
    { key: "xi", name: "Growth Experiments Q2", clientKey: "willow", status: "active", billable: true },
    { key: "kappa", name: "Archived Pilot 2024", clientKey: "maple", status: "archived", billable: true },
    { key: "lambda", name: "Archived Proof of Concept", clientKey: null, status: "archived", billable: false },
    { key: "mu", name: "Empty Members Project", clientKey: null, status: "active", billable: false },
    { key: "arch1", name: "Archived Horizon v1", clientKey: "horizon", status: "archived", billable: true },
    { key: "arch2", name: "Archived Summit Reports", clientKey: "summit", status: "archived", billable: true },
  ];
  const projects = projectDefs.map((p, i) =>
    tag({
      id: stableId(`project.${p.key}`),
      name: p.name,
      billable: p.billable,
      disable_activity: i % 4 === 0,
      allow_project_tracking: true,
      disable_idle_time: i % 5 === 0,
      client_id: p.clientKey ? stableId(`client.${p.clientKey}`) : "",
      managers_notes: i % 2 === 0 ? "Managers: prioritize milestone 2." : "",
      users_notes: "",
      viewers_notes: i % 3 === 0 ? "Viewers: read-only dashboards." : "",
      status: p.status,
      created_at: daysAgo(120 - i),
      created_by: stableId("member.owner"),
      updated_by: stableId("member.admin"),
      updated_at: now,
      archived_by: p.status === "archived" ? stableId("member.admin") : "",
      archived_at: p.status === "archived" ? daysAgo(30) : null,
    }),
  );

  const clientBudgets = clients.map((c, i) =>
    tag({
      id: stableId(`clientbudget.${c.id}`),
      client_id: c.id,
      type: ["hourly", "fixed", "retainer", "none"][i % 4],
      based_on: ["per_person", "per_project", "total"][i % 3],
      cost: [12000, 45000, 8000, 0][i % 4],
      notify_at_pct: 80,
      resets: ["monthly", "quarterly", "yearly", "never"][i % 4],
      start_date: daysAgo(60),
      created_by: stableId("member.owner"),
      updated_by: stableId("member.admin"),
      created_at: daysAgo(60),
      updated_at: now,
    }),
  );

  const clientInvoicing = clients.map((c, i) =>
    tag({
      id: stableId(`clientinvoice.${c.id}`),
      client_id: c.id,
      custom_for_client: i % 3 === 0,
      notes: i % 2 === 0 ? "Net 30, USD only." : "",
      net_terms_days: 30,
      tax_rate: 8.25,
      auto_invoicing: i % 2 === 0,
      auto_invoice_amount_based_on: i % 2 === 0 ? "hourly" : "fixed",
      auto_fixed_amount: i % 2 === 0 ? 0 : 2500,
      auto_invoice_frequency: ["weekly", "biweekly", "monthly"][i % 3],
      auto_invoice_delay_days: 3,
      auto_invoice_reminder_days: 7,
      auto_invoice_line_items: "time_and_materials",
      include_non_billable_time: false,
      include_expenses: i % 4 === 0,
      created_by: stableId("member.owner"),
      updated_by: stableId("member.admin"),
      created_at: daysAgo(55),
      updated_at: now,
    }),
  );

  const projectMembers = [];
  const pmSpecs = [
    ["alpha", ["manager1", "lead.platform", "emp1", "emp2", "emp.s1.1", "emp.s1.2", "intern1", "viewer1"], ["manager", "manager", "member", "member", "member", "member", "member", "viewer"]],
    ["beta", ["manager1", "lead.finance", "emp2", "emp.s2.1", "user1"], ["manager", "manager", "member", "member", "member"]],
    ["gamma", ["manager2", "lead.ops", "emp3", "emp.s3.1"], ["manager", "manager", "member", "member"]],
    ["delta", ["admin", "lead.platform", "contractor1"], ["manager", "member", "member"]],
    ["epsilon", ["manager3", "lead.mobile", "emp1", "emp8", "blair"], ["manager", "manager", "member", "member", "member"]],
    ["zeta", ["supermanager", "lead.finance", "emp2", "emp.s2.2", "emp3"], ["manager", "manager", "member", "member", "member"]],
    ["eta", ["manager2", "lead.ops", "emp7", "emp9"], ["manager", "manager", "member", "member"]],
    ["theta", ["admin", "manager1", "manager2", "manager3", "emp1", "emp2", "emp3", "emp5", "emp.s1.3", "viewer1", "user1"], ["manager", "manager", "manager", "manager", "member", "member", "member", "member", "member", "viewer", "member"]],
    ["iota", ["manager2", "emp6", "emp12"], ["manager", "member", "member"]],
    ["omicron", ["manager3", "lead.mobile", "emp8", "emp9", "contractor1"], ["manager", "manager", "member", "member", "member"]],
    ["pi", ["manager1", "emp5", "emp6", "viewer3"], ["manager", "member", "member", "viewer"]],
    ["rho", ["manager4", "emp10", "emp11"], ["manager", "member", "member"]],
    ["sigma", ["manager4", "emp11", "contractor2"], ["manager", "member", "member"]],
    ["tau", ["manager3", "user3", "emp9"], ["manager", "member", "member"]],
    ["upsilon", ["admin", "manager3", "manager4", "emp8", "emp10"], ["manager", "manager", "manager", "member", "member"]],
    ["phi", ["manager1", "lead.platform", "emp.s1.1", "emp.s1.2"], ["manager", "manager", "member", "member"]],
    ["chi", ["manager2", "lead.finance", "emp.s2.1", "emp7"], ["manager", "manager", "member", "member"]],
    ["psi", ["manager2", "emp3", "emp.s3.1", "intern2"], ["manager", "member", "member", "member"]],
    ["omega", ["admin", "supermanager", "lead.platform", "contractor1", "contractor2"], ["manager", "manager", "member", "member", "member"]],
    ["nu2", ["manager1", "lead.platform", "emp2", "emp.s1.3"], ["manager", "manager", "member", "member"]],
    ["xi", ["manager4", "emp10", "user1", "user2"], ["manager", "member", "member", "member"]],
    ["mu", [], []],
    ["kappa", ["admin", "manager1"], ["manager", "viewer"]],
    ["lambda", ["admin"], ["manager"]],
    ["arch1", ["manager1", "emp4"], ["manager", "member"]],
    ["arch2", ["manager2", "emp3"], ["manager", "member"]],
  ];
  for (const [projKey, memberKeys, roles] of pmSpecs) {
    const fixedKeys = memberKeys.map((mk) => (mk === "blair" ? "lead.mobile" : mk));
    projectMembers.push(...buildProjectMemberRows(projKey, fixedKeys, roles));
  }

  const projectBudgets = ["alpha", "beta", "epsilon", "zeta", "theta", "omicron", "rho", "upsilon", "phi", "omega"].map((k, i) =>
    tag({
      id: stableId(`projectbudget.${k}`),
      project_id: stableId(`project.${k}`),
      type: ["fixed", "hourly"][i % 2],
      based_on: "total",
      cost: [25000, 18000, 32000, 12000, 50000, 22000, 15000, 38000, 28000, 42000][i],
      notify_project_members: true,
      notify_at_pct: 85,
      who_to_notify: "managers",
      stop_timers_when_reached: i % 2 === 0,
      stop_timers_at_pct: 100,
      resets: "monthly",
      start_date: daysAgo(45),
      include_non_billable_time: false,
      created_at: daysAgo(45),
      created_by: stableId("member.owner"),
      updated_by: stableId("member.admin"),
    }),
  );

  const projectMemberLimits = ["alpha", "theta", "beta", "omicron", "rho"].map((k, i) =>
    tag({
      id: stableId(`pmlimit.${k}`),
      project_id: stableId(`project.${k}`),
      member_id:
        i === 0
          ? stableId("member.emp1")
          : i === 1
            ? stableId("member.emp2")
            : i === 2
              ? stableId("member.emp.s2.1")
              : i === 3
                ? stableId("member.emp8")
                : stableId("member.emp10"),
      type: "hours",
      based_on: "per_person",
      cost: [120, 80, 100, 90, 75][i],
      resets: "monthly",
      start_date: daysAgo(30),
      notify_at_pct: 90,
      notify_project_members: true,
      created_at: daysAgo(30),
      created_by: stableId("member.owner"),
      updated_by: stableId("member.admin"),
    }),
  );

  const teamMembers = [];
  const teamSpecs = [
    ["platform", ["manager1", "lead.platform", "emp1", "emp2", "emp.s1.1", "emp.s1.2", "emp.s1.3"], ["manager1", "lead.platform"]],
    ["frontend", ["lead.platform", "emp.s1.1", "emp.s1.2", "intern1"], ["lead.platform"]],
    ["backend", ["emp1", "emp5", "emp.s1.3", "contractor1"], ["emp1"]],
    ["design", ["emp2", "viewer1", "emp6", "intern2"], ["emp2"]],
    ["ops", ["manager2", "lead.ops", "emp3", "emp7", "user2"], ["manager2", "lead.ops"]],
    ["qa", ["emp3", "emp6", "user1", "emp.s2.2"], ["emp3"]],
    ["mobile", ["manager3", "lead.mobile", "emp8", "emp9", "user3"], ["manager3", "lead.mobile"]],
    ["devops", ["lead.platform", "emp5", "contractor1"], ["lead.platform"]],
    ["security", ["admin", "supermanager", "contractor2"], ["admin"]],
    ["data", ["manager4", "emp10", "emp11", "user1"], ["manager4"]],
    ["support", ["emp7", "emp9", "viewer3"], ["emp7"]],
    ["saleseng", ["manager1", "manager2", "user1", "client1"], ["manager1"]],
    ["infra", ["lead.platform", "emp5", "emp10"], ["lead.platform"]],
    ["growth", ["manager4", "emp11", "user2", "user3"], ["manager4"]],
  ];
  for (const [teamKey, memberKeys, leads] of teamSpecs) {
    teamMembers.push(...buildTeamMemberRows(teamKey, memberKeys, leads));
  }

  const teamProjects = [
    ["platform", "alpha"],
    ["platform", "beta"],
    ["platform", "theta"],
    ["platform", "omega"],
    ["platform", "nu2"],
    ["frontend", "alpha"],
    ["frontend", "phi"],
    ["frontend", "nu2"],
    ["backend", "beta"],
    ["backend", "zeta"],
    ["backend", "delta"],
    ["design", "gamma"],
    ["design", "epsilon"],
    ["design", "pi"],
    ["ops", "beta"],
    ["ops", "zeta"],
    ["ops", "eta"],
    ["ops", "upsilon"],
    ["qa", "alpha"],
    ["qa", "iota"],
    ["qa", "theta"],
    ["mobile", "epsilon"],
    ["mobile", "omicron"],
    ["mobile", "tau"],
    ["devops", "omega"],
    ["devops", "rho"],
    ["security", "omega"],
    ["security", "sigma"],
    ["data", "theta"],
    ["data", "upsilon"],
    ["data", "xi"],
    ["support", "gamma"],
    ["support", "psi"],
    ["saleseng", "beta"],
    ["saleseng", "chi"],
    ["infra", "rho"],
    ["infra", "upsilon"],
    ["growth", "xi"],
    ["growth", "tau"],
  ].map(([teamKey, projKey], i) =>
    tag({
      id: stableId(`tp.${teamKey}.${projKey}`),
      team_id: stableId(`team.${teamKey}`),
      project_id: stableId(`project.${projKey}`),
      assigned_at: daysAgo(35 - i),
      assigned_by: stableId("member.admin"),
    }),
  );

  const clientProjects = [];
  const cpLinks = [
    ["horizon", "alpha"],
    ["horizon", "epsilon"],
    ["horizon", "theta"],
    ["horizon", "phi"],
    ["horizon", "arch1"],
    ["summit", "beta"],
    ["summit", "zeta"],
    ["summit", "chi"],
    ["summit", "iota"],
    ["summit", "arch2"],
    ["nova", "gamma"],
    ["nova", "eta"],
    ["nova", "psi"],
    ["atlas", "theta"],
    ["atlas", "upsilon"],
    ["pine", "omicron"],
    ["pine", "pi"],
    ["ridge", "rho"],
    ["cedar", "sigma"],
    ["willow", "tau"],
    ["willow", "xi"],
  ];
  for (const [clientKey, projKey] of cpLinks) {
    clientProjects.push(
      tag({
        id: stableId(`cp.${clientKey}.${projKey}`),
        client_id: stableId(`client.${clientKey}`),
        project_id: stableId(`project.${projKey}`),
        assigned_by: stableId("member.admin"),
        assigned_at: daysAgo(40),
      }),
    );
  }

  const tasks = [];
  const taskSubtasks = [];
  const taskComments = [];
  const taskAttachments = [];
  let order = 0;

  const assigneePool = [
    "emp1",
    "emp2",
    "emp3",
    "emp5",
    "emp6",
    "emp.s1.1",
    "emp.s1.2",
    "emp.s2.1",
    "emp.s3.1",
    "lead.platform",
    "lead.finance",
    "lead.ops",
    "manager1",
    "manager2",
    "user1",
    "intern1",
  ];
  const teamByProject = {
    alpha: "platform",
    beta: "backend",
    gamma: "design",
    delta: "backend",
    epsilon: "mobile",
    zeta: "ops",
    eta: "ops",
    theta: "data",
    iota: "qa",
    omicron: "mobile",
    pi: "design",
    rho: "infra",
    sigma: "security",
    tau: "growth",
    upsilon: "data",
    phi: "frontend",
    chi: "ops",
    psi: "support",
    omega: "security",
    nu2: "frontend",
    xi: "growth",
    mu: "platform",
    kappa: "platform",
    lambda: "platform",
    arch1: "platform",
    arch2: "ops",
  };

  const tasksPerProject = {
    alpha: 22,
    theta: 20,
    beta: 14,
    gamma: 10,
    epsilon: 12,
    zeta: 12,
    omicron: 11,
    upsilon: 10,
    omega: 9,
    mu: 0,
    kappa: 3,
    lambda: 2,
    arch1: 3,
    arch2: 2,
  };
  const defaultActiveTaskCount = 8;
  const defaultArchivedTaskCount = 3;

  for (const proj of projectDefs) {
    const projKey = proj.key;
    const count =
      tasksPerProject[projKey] ??
      (proj.status === "archived" ? defaultArchivedTaskCount : defaultActiveTaskCount);
    const teamKey = teamByProject[projKey] ?? "platform";

    for (let i = 0; i < count; i++) {
      const taskId = stableId(`task.${projKey}.${i}`);
      const assignee = assigneePool[(order + i) % assigneePool.length];
      const stem = TASK_TITLE_STEMS[i % TASK_TITLE_STEMS.length];
      const status = TASK_STATUSES[(order + i) % TASK_STATUSES.length];
      const priority = TASK_PRIORITIES[(order + i * 2) % TASK_PRIORITIES.length];

      tasks.push(
        tag({
          id: taskId,
          project_id: stableId(`project.${projKey}`),
          team_id: stableId(`team.${teamKey}`),
          title: `${stem}: ${proj.name}`,
          description: `Variant seed task ${i + 1}/${count} on ${projKey} (${status}, ${priority}).`,
          status,
          priority,
          order_index: order++,
          duration_minutes: [30, 45, 60, 90, 120, 180, 240][i % 7],
          assigned_to: stableId(`member.${assignee}`),
          due_date: i % 5 === 0 ? daysAhead(3 + (i % 14)) : daysAgo(i % 12),
          created_at: daysAgo(20 - (i % 18)),
          updated_at: now,
          created_by: stableId(`member.${i % 2 === 0 ? "manager1" : "lead.platform"}`),
          updated_by: stableId(`member.${assignee}`),
        }),
      );

      if (i % 2 === 0) {
        taskSubtasks.push(
          tag({
            id: stableId(`subtask.${projKey}.${i}.a`),
            task_id: taskId,
            title: "Discovery & requirements",
            completed: status === "done" || (status === "in_review" && i % 2 === 0),
            order_index: 0,
            created_at: daysAgo(12),
            created_by: stableId(`member.${assignee}`),
            updated_by: stableId(`member.${assignee}`),
          }),
          tag({
            id: stableId(`subtask.${projKey}.${i}.b`),
            task_id: taskId,
            title: "Build & verify",
            completed: status === "done",
            order_index: 1,
            created_at: daysAgo(10),
            created_by: stableId(`member.${assignee}`),
            updated_by: stableId(`member.${assignee}`),
          }),
        );
        if (i % 4 === 0) {
          taskSubtasks.push(
            tag({
              id: stableId(`subtask.${projKey}.${i}.c`),
              task_id: taskId,
              title: "Client sign-off",
              completed: false,
              order_index: 2,
              created_at: daysAgo(8),
              created_by: stableId("member.manager1"),
              updated_by: stableId("member.manager1"),
            }),
          );
        }
      }

      if (i % 3 === 0) {
        taskComments.push(
          tag({
            id: stableId(`comment.${projKey}.${i}`),
            task_id: taskId,
            body: `Stakeholder note on ${projKey}: ${status === "blocked" ? "blocked on external dependency." : "on track for this sprint."}`,
            created_at: daysAgo(4),
            created_by: stableId(`member.${i % 2 === 0 ? "manager1" : "lead.finance"}`),
            updated_by: stableId(`member.${i % 2 === 0 ? "manager1" : "lead.finance"}`),
          }),
        );
      }

      if (i % 5 === 0) {
        taskAttachments.push(
          tag({
            id: stableId(`attach.${projKey}.${i}`),
            task_id: taskId,
            file_url: `https://variant-test.local/files/${projKey}-spec-${i}.pdf`,
            file_name: `${projKey}-spec-${i}.pdf`,
            uploaded_at: daysAgo(6),
            uploaded_by: stableId(`member.${assignee}`),
          }),
        );
      }
    }
  }

  const invites = [
    { key: "pending1", email: "pending.invite1@variant-test.local", status: "pending", role: "Employee" },
    { key: "pending2", email: "awaiting.signup@variant-test.local", status: "pending_signup", role: "User" },
    { key: "expired1", email: "expired.invite@variant-test.local", status: "expired", role: "Viewer" },
    { key: "accepted1", email: "joined.user@variant-test.local", status: "accepted", role: "Employee" },
    { key: "open1", email: "open.link@variant-test.local", status: "pending", role: "Manager", kind: "open_link" },
    { key: "bulk1", email: "bulk.one@variant-test.local", status: "pending", role: "Employee" },
    { key: "bulk2", email: "bulk.two@variant-test.local", status: "pending", role: "Employee" },
    { key: "highpay", email: "high.pay@variant-test.local", status: "pending", role: "Employee", pay: 95 },
  ].map((inv, i) =>
    tag({
      id: stableId(`invite.${inv.key}`),
      email: inv.email,
      role_id: stableId(`role.${inv.role.toLowerCase().replace(/\s+/g, "")}`),
      role_name: inv.role,
      invite_token: crypto.randomBytes(16).toString("hex"),
      invite_kind: inv.kind ?? "email",
      project_ids_csv: `${stableId("project.alpha")},${stableId("project.theta")}`,
      pay_rate: inv.pay ?? 55,
      weekly_limit: "40h",
      currency: "USD",
      status: inv.status,
      sent_at: daysAgo(20 - i),
      accepted_at: inv.status === "accepted" ? daysAgo(5) : null,
      created_by: stableId("member.admin"),
      updated_by: stableId("member.admin"),
    }),
  );

  const inviteProjects = invites.flatMap((inv) => [
    tag({
      id: stableId(`inviteproj.${inv.id}.alpha`),
      invite_id: inv.id,
      project_id: stableId("project.alpha"),
      created_by: stableId("member.admin"),
    }),
    tag({
      id: stableId(`inviteproj.${inv.id}.theta`),
      invite_id: inv.id,
      project_id: stableId("project.theta"),
      created_by: stableId("member.admin"),
    }),
  ]);

  const membersFieldData = [];
  let pos = 0;
  for (const [type, labels] of [
    ["jobTitle", ["Intern / Entry level", "Senior Engineer", "Staff Engineer"]],
    ["department", ["Engineering", "Product", "Operations"]],
    ["employmentType", ["FTE - hourly (full-time employee)", "Contractor - hourly"]],
    ["taxType", ["W-2", "1099"]],
  ]) {
    for (const label of labels) {
      membersFieldData.push(
        tag({
          id: stableId(`mfd.org.${type}.${pos}`),
          type,
          label,
          position: pos++,
          memberDocId: "",
          created_by: stableId("member.owner"),
        }),
      );
    }
  }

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

  return {
    collections,
    registry,
    meta: {
      seedTag: SEED_TAG,
      seedVersion: SEED_VERSION,
      counts: Object.fromEntries(Object.entries(collections).map(([k, v]) => [k, v.length])),
    },
  };
}
