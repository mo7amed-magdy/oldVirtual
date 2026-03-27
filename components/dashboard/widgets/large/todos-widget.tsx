"use client"

import { motion } from "framer-motion"
import { CheckSquare, ExternalLink } from "lucide-react"
import { widgetItemMotion } from "../_shared/motion"

function CheckMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

export function TodosWidget({ view }: { view: "me" | "all" }) {
  const todos = view === "me"
    ? [
        { task: "Review API documentation", project: "Backend", done: true },
        { task: "Fix login bug", project: "Frontend", done: false },
        { task: "Update user dashboard", project: "Frontend", done: false },
        { task: "Write unit tests", project: "Testing", done: false },
      ]
    : [
        { task: "Sprint planning meeting", project: "Team", done: true },
        { task: "Code review for PR #234", project: "Backend", done: true },
        { task: "Deploy staging environment", project: "DevOps", done: false },
        { task: "Client presentation prep", project: "Sales", done: false },
      ]

  return (
    <motion.div variants={widgetItemMotion} className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 col-span-2 min-h-[400px] flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-500 flex items-center justify-center">
            <CheckSquare className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800">To-dos</h3>
            <p className="text-xs text-slate-500">{todos.filter(t => !t.done).length} pending tasks</p>
          </div>
        </div>
        <button className="text-sm text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1">
          Add task <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="space-y-2 flex-1">
        {todos.map((todo, i) => (
          <div
            key={i}
            className={`flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors ${
              todo.done ? "opacity-60" : ""
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                todo.done
                  ? "bg-emerald-500 border-emerald-500 text-white"
                  : "border-slate-300"
              }`}
            >
              {todo.done && <CheckMark className="w-3 h-3" />}
            </div>
            <div className="flex-1">
              <p className={`text-sm ${todo.done ? "line-through text-slate-400" : "text-slate-700"}`}>
                {todo.task}
              </p>
            </div>
            <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-500 rounded">
              {todo.project}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  )
}
