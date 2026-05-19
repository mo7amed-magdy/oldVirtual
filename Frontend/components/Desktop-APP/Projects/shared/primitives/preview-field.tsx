"use client"

export function PreviewField({
  value,
  placeholder = "—",
}: {
  value: string
  placeholder?: string
}) {
  return (
    <div className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700">
      {value.trim() ? value : <span className="text-slate-400">{placeholder}</span>}
    </div>
  )
}
