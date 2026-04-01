"use client"

import { Label, Input, Select } from "./ui"
import { INDUSTRIES, CURRENCIES, WEEK_STARTS, TIME_ZONES } from "./constants"

export default function CompanyInformation() {
  return (
    <div className="py-4 w-full space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div><Label label="Name" required /><Input defaultValue="Acme Corp" /></div>
        <div><Label label="Industry" required /><Select options={INDUSTRIES} defaultValue="Technology" /></div>
        <div><Label label="Currency" required info="The default currency for all financial transactions and reporting." /><Select options={CURRENCIES} defaultValue="USD - United States Dollar" /></div>
        <div><Label label="Start Week On" required /><Select options={WEEK_STARTS} defaultValue="Monday" /></div>
        <div><Label label="Tax ID" info="Your organization's tax identification number." /><Input placeholder="Enter tax ID" /></div>
        <div>
          <Label label="Logo" />
          <div className="flex items-center gap-3">
            <label className="cursor-pointer px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white hover:bg-slate-50 transition-colors">
              Choose File<input type="file" className="hidden" />
            </label>
            <span className="text-sm text-slate-400">Max 1 MB</span>
          </div>
        </div>
      </div>
      <div><Label label="Time Zone" required /><Select options={TIME_ZONES} defaultValue="(GMT-05:00) America/New_York" /></div>
      <div><Label label="Address" /><Input isArea /></div>
      <div className="flex gap-3 pt-2 pb-6">
        <button className="px-5 py-2 text-sm font-medium border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors">Cancel</button>
        <button className="px-5 py-2 text-sm font-semibold bg-[#006e2f] text-white rounded-lg hover:bg-[#005a26] transition-colors">Save</button>
      </div>
    </div>
  )
}
