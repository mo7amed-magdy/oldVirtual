"use client"

import { SettingsAllPage } from "@/components/settings/settings-all"
import OrganizationSettingsPage from "@/components/settings/organization/sections/main"
import MembersSettings from "@/components/settings/members/sections/members"
import SchedulesSettings from "@/components/settings/general/sections/schedules"
import { BillingPage } from "@/components/settings/billing/billing"
import { IntegrationsSettingsPage } from "@/components/settings/integrations/integrations-page"
import { PoliciesSettingsPage } from "@/components/settings/policy/policies-settings-page"
import { EnterpriseSecuritySettingsPage } from "@/components/settings/enterprise-security/enterprise-security-page"
import { ActivityTrackingSettingsPage } from "@/components/settings/activity-tracking/activity-tracking-page"
import { SubscriptionPlans } from "@/components/settings/billing/sections/plans"
import type { PageChunkProps } from "../types"

export default function SettingsChunk({ pageId, onNavigate }: PageChunkProps) {
  switch (pageId) {
    case "settings-all":
      return <SettingsAllPage onNavigate={onNavigate} />
    case "settings-organization":
      return <OrganizationSettingsPage onNavigate={onNavigate} />
    case "settings-members":
      return <MembersSettings onNavigate={onNavigate} />
    case "settings-schedules":
      return <SchedulesSettings onNavigate={onNavigate} />
    case "settings-activity":
      return <ActivityTrackingSettingsPage onNavigate={onNavigate} />
    case "settings-integrations":
      return <IntegrationsSettingsPage />
    case "settings-policies":
      return <PoliciesSettingsPage />
    case "settings-enterprise-security":
      return <EnterpriseSecuritySettingsPage />
    case "settings-billing-plans":
      return <SubscriptionPlans onNavigate={onNavigate} />
    case "settings-billing":
    default:
      return <BillingPage onNavigate={onNavigate} />
  }
}
