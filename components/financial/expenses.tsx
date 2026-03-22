"use client"

import { useState, useMemo, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Calendar, ChevronLeft, ChevronRight, ChevronDown, X, Check,
} from "lucide-react"
import { cn } from "@/lib/utils"

// ─── Types ────────────────────────────────────────────────────────────────────

type ExpenseTab = "uninvoiced" | "invoiced" | "paid" | "all"

interface Expense {
  id: string
  member: string
  memberAvatar: string
  memberColor: string
  date: string
  description: string
  amount: number
  category: string
  project: string
  status: ExpenseTab
  billable: boolean
  receipt?: string
}

// ─── Constants ────────────────────────────────────────────────────────────────

const CATEGORIES = [
  "Advertising","Benefits","Car","Equipment","Fees","Home Office",
  "Insurance","Interest","Labor","Maintenance","Mileage",
  "Office Supplies","Other","Professional Services","Rent","Subcontractor",
  "Taxes","Travel","Utilities",
]

const PROJECTS_LIST = [
  "Frontend Architecture","API Development","UI/UX Design System",
  "Mobile App","Backend Services","Data Pipeline",
]

const MEMBER_AVATARS: Record<string,{color:string}> = {
  "Sarah Johnson": { color: "#6366f1" },
  "Mike Chen":     { color: "#22c55e" },
  "Emily Davis":   { color: "#f59e0b" },
  "Alex Thompson": { color: "#ec4899" },
  "Lisa Wang":     { color: "#14b8a6" },
}

// ─── Mock expenses ────────────────────────────────────────────────────────────

const MOCK_EXPENSES: Expense[] = [
  { id:"e1", member:"Sarah Johnson", memberAvatar:"SJ", memberColor:"#6366f1", date:"Mar 3, 2026",  description:"Client dinner",            amount:142.50, category:"Meals",              project:"Frontend Architecture", status:"uninvoiced", billable:true  },
  { id:"e2", member:"Mike Chen",     memberAvatar:"MC", memberColor:"#22c55e", date:"Mar 5, 2026",  description:"AWS hosting Mar",          amount:320.00, category:"Utilities",          project:"API Development",       status:"uninvoiced", billable:true  },
  { id:"e3", member:"Emily Davis",   memberAvatar:"ED", memberColor:"#f59e0b", date:"Mar 8, 2026",  description:"Figma subscription",       amount: 45.00, category:"Professional Services",project:"UI/UX Design System",  status:"uninvoiced", billable:false },
  { id:"e4", member:"Alex Thompson", memberAvatar:"AT", memberColor:"#ec4899", date:"Mar 10, 2026", description:"Office supplies",          amount: 67.80, category:"Office Supplies",     project:"Backend Services",      status:"uninvoiced", billable:false },
  { id:"e5", member:"Lisa Wang",     memberAvatar:"LW", memberColor:"#14b8a6", date:"Mar 12, 2026", description:"Travel – SF to LA",        amount:215.00, category:"Travel",             project:"Mobile App",            status:"uninvoiced", billable:true  },
  { id:"e6", member:"Sarah Johnson", memberAvatar:"SJ", memberColor:"#6366f1", date:"Mar 2, 2026",  description:"Google Ads – Feb",         amount:500.00, category:"Advertising",        project:"Frontend Architecture", status:"invoiced",   billable:true  },
  { id:"e7", member:"Mike Chen",     memberAvatar:"MC", memberColor:"#22c55e", date:"Mar 4, 2026",  description:"Subcontractor – design",   amount:1200.00,category:"Subcontractor",       project:"UI/UX Design System",   status:"invoiced",   billable:true  },
  { id:"e8", member:"Emily Davis",   memberAvatar:"ED", memberColor:"#f59e0b", date:"Mar 7, 2026",  description:"Insurance premium",        amount:340.00, category:"Insurance",          project:"API Development",       status:"invoiced",   billable:false },
  { id:"e9", member:"Alex Thompson", memberAvatar:"AT", memberColor:"#ec4899", date:"Feb 20, 2026", description:"Rent – co-working space",  amount:850.00, category:"Rent",               project:"Backend Services",      status:"paid",       billable:false },
  { id:"e10",member:"Lisa Wang",     memberAvatar:"LW", memberColor:"#14b8a6", date:"Feb 22, 2026", description:"Equipment – MacBook Pro",  amount:2499.00,category:"Equipment",          project:"Mobile App",            status:"paid",       billable:true  },
  { id:"e11",member:"Sarah Johnson", memberAvatar:"SJ", memberColor:"#6366f1", date:"Feb 25, 2026", description:"Labor – freelance dev",    amount:960.00, category:"Labor",              project:"Frontend Architecture", status:"paid",       billable:true  },
  { id:"e12",member:"Mike Chen",     memberAvatar:"MC", memberColor:"#22c55e", date:"Mar 1, 2026",  description:"Car – mileage Feb",        amount: 88.40, category:"Car",                project:"API Development",       status:"paid",       billable:false },
]

// ─── Date picker utilities ────────────────────────────────────────────────────

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"]
const DAY_MO = ["Mo","Tu","We","Th","Fr","Sa","Su"]

function getDIM(y:number,m:number){ return new Date(y,m+1,0).getDate() }
function getFDOW(y:number,m:number){ const d=new Date(y,m,1).getDay(); return d===0?6:d-1 }

function fmtFull(d:Date){
  return d.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric",year:"numeric"})
}
function fmtShortRange(d:Date){
  return d.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric",year:"numeric"})
}

// ─── Single date picker (blue header, Mo-first, all blue numbers) ─────────────

function SingleDatePicker({ value, onChange, onClose }: {
  value: Date|null; onChange:(d:Date)=>void; onClose:()=>void
}) {
  const [y,setY] = useState(value?.getFullYear()??2026)
  const [m,setM] = useState(value?.getMonth()??2)

  const dim = getDIM(y,m)
  const fdow = getFDOW(y,m)
  const prevDim = getDIM(y,m===0?11:m-1)

  const cells:{date:Date;in:boolean}[] = []
  for(let i=0;i<fdow;i++){
    const d=m===0?new Date(y-1,11,prevDim-fdow+1+i):new Date(y,m-1,prevDim-fdow+1+i)
    cells.push({date:d,in:false})
  }
  for(let i=1;i<=dim;i++) cells.push({date:new Date(y,m,i),in:true})
  const rem=42-cells.length
  for(let i=1;i<=rem;i++) cells.push({date:m===11?new Date(y+1,0,i):new Date(y,m+1,i),in:false})

  function nav(dir:-1|1){
    if(dir===-1){if(m===0){setY(v=>v-1);setM(11)}else setM(v=>v-1)}
    else{if(m===11){setY(v=>v+1);setM(0)}else setM(v=>v+1)}
  }
  const isSel=(d:Date)=>value&&d.getFullYear()===value.getFullYear()&&d.getMonth()===value.getMonth()&&d.getDate()===value.getDate()

  return (
    <motion.div initial={{opacity:0,y:-6}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-6}} transition={{duration:0.14}}
      className="absolute left-0 top-14 z-30 bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden w-[300px]">
      <div className="flex items-center justify-between px-4 py-3" style={{background:"#2196f3"}}>
        <button onClick={()=>nav(-1)} className="p-1 hover:bg-white/20 rounded transition-colors">
          <ChevronLeft className="w-4 h-4 text-white"/>
        </button>
        <span className="text-sm font-bold text-white">{MONTHS[m].slice(0,3)} {y}</span>
        <button onClick={()=>nav(1)} className="p-1 hover:bg-white/20 rounded transition-colors">
          <ChevronRight className="w-4 h-4 text-white"/>
        </button>
      </div>
      {/* Day headers — Mo highlighted */}
      <div className="grid grid-cols-7" style={{background:"#e3f2fd"}}>
        {DAY_MO.map(n=>(
          <div key={n} className={cn("text-center text-xs font-bold py-2",
            n==="Mo"?"bg-slate-100 text-slate-600":"text-blue-500")}>
            {n}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 p-1 bg-white">
        {cells.map((cell,i)=>(
          <button key={i}
            onClick={()=>{if(cell.in){onChange(cell.date);onClose()}}}
            className={cn(
              "h-9 w-9 mx-auto flex items-center justify-center rounded-full text-sm transition-colors",
              isSel(cell.date)?"bg-blue-500 text-white font-bold":
              !cell.in?"text-slate-300 cursor-default":
              "text-blue-500 hover:bg-blue-50 cursor-pointer font-medium"
            )}>
            {cell.date.getDate()}
          </button>
        ))}
      </div>
    </motion.div>
  )
}

// ─── Dual date range picker ───────────────────────────────────────────────────

function sameDay(a:Date|null,b:Date|null){
  return !!a&&!!b&&a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate()
}
function isBetween(d:Date,s:Date|null,e:Date|null){
  if(!s||!e)return false
  const t=d.getTime();return t>Math.min(s.getTime(),e.getTime())&&t<Math.max(s.getTime(),e.getTime())
}

function DualCalGrid({year,month,onNav,start,end,hover,onSelect,onHover,showFooter}:{
  year:number;month:number;onNav:(y:number,m:number)=>void
  start:Date|null;end:Date|null;hover:Date|null
  onSelect:(d:Date)=>void;onHover:(d:Date|null)=>void;showFooter?:boolean
}){
  const dim=getDIM(year,month)
  const fdow=getFDOW(year,month)
  const prevDim=getDIM(year,month===0?11:month-1)
  const effEnd=end??hover

  const cells:{date:Date;in:boolean}[]=[]
  for(let i=0;i<fdow;i++){
    const d=month===0?new Date(year-1,11,prevDim-fdow+1+i):new Date(year,month-1,prevDim-fdow+1+i)
    cells.push({date:d,in:false})
  }
  for(let i=1;i<=dim;i++) cells.push({date:new Date(year,month,i),in:true})
  const rem=42-cells.length
  for(let i=1;i<=rem;i++) cells.push({date:month===11?new Date(year+1,0,i):new Date(year,month+1,i),in:false})

  const prevY=month===0?year-1:year,prevM=month===0?11:month-1
  const nextY=month===11?year+1:year,nextM=month===11?0:month+1

  return (
    <div className="min-w-[230px]">
      <div className="flex items-center justify-between px-3 py-2.5" style={{background:"#2196f3"}}>
        <button onClick={()=>onNav(prevY,prevM)} className="p-1 hover:bg-white/20 rounded transition-colors">
          <ChevronLeft className="w-4 h-4 text-white"/>
        </button>
        <span className="text-sm font-bold text-white">{MONTHS[month].slice(0,3)} {year}</span>
        <button onClick={()=>onNav(nextY,nextM)} className="p-1 hover:bg-white/20 rounded transition-colors">
          <ChevronRight className="w-4 h-4 text-white"/>
        </button>
      </div>
      <div className="grid grid-cols-7" style={{background:"#e3f2fd"}}>
        {DAY_MO.map(n=>(
          <div key={n} className={cn("text-center text-xs font-bold py-2",
            n==="Mo"?"bg-slate-100 text-slate-600":"text-blue-500")}>
            {n}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 bg-white">
        {cells.map((cell,i)=>{
          const isS=sameDay(cell.date,start)
          const isE=sameDay(cell.date,effEnd)
          const inR=isBetween(cell.date,start,effEnd)
          return(
            <div key={i} className={cn("h-9 flex items-center justify-center cursor-pointer",inR&&"bg-blue-50")}
              onClick={()=>onSelect(cell.date)}
              onMouseEnter={()=>onHover(cell.date)}
              onMouseLeave={()=>onHover(null)}>
              <span className={cn(
                "w-8 h-8 flex items-center justify-center rounded-full text-sm transition-colors font-medium",
                isS||isE?"bg-blue-500 text-white font-bold":
                !cell.in?"text-slate-300":
                "text-blue-500 hover:bg-blue-100"
              )}>{cell.date.getDate()}</span>
            </div>
          )
        })}
      </div>
      {showFooter&&(
        <div className="text-center text-xs text-slate-500 py-2 border-t border-slate-100 bg-white">
          {start?fmtShortRange(start):"—"}
        </div>
      )}
    </div>
  )
}

function DualDateRangePicker({onApply,onCancel}:{onApply:(l:string)=>void;onCancel:()=>void}){
  const [lY,setLY]=useState(2026)
  const [lM,setLM]=useState(2)
  const [start,setStart]=useState<Date|null>(new Date(2026,2,1))
  const [end,setEnd]=useState<Date|null>(new Date(2026,2,31))
  const [hover,setHover]=useState<Date|null>(null)
  const [activePreset,setActivePreset]=useState<string>("This month")

  const rY=lM===11?lY+1:lY,rM=lM===11?0:lM+1

  function select(d:Date){
    setActivePreset("")
    if(!start||(start&&end)){setStart(d);setEnd(null)}
    else{if(d<start){setEnd(start);setStart(d)}else setEnd(d)}
  }
  function navL(){if(lM===0){setLY(v=>v-1);setLM(11)}else setLM(v=>v-1)}
  function navR(){if(lM===11){setLY(v=>v+1);setLM(0)}else setLM(v=>v+1)}

  const PRESETS=[
    {label:"Today",      fn:()=>{const t=new Date();setStart(t);setEnd(t)}},
    {label:"Yesterday",  fn:()=>{const t=new Date();t.setDate(t.getDate()-1);setStart(t);setEnd(t)}},
    {label:"Last 7 days",fn:()=>{const e=new Date(),s=new Date();s.setDate(s.getDate()-6);setStart(s);setEnd(e)}},
    {label:"Last week",  fn:()=>{
      const n=new Date(),dow=n.getDay()||7
      const s=new Date(n);s.setDate(n.getDate()-dow-6)
      const e=new Date(n);e.setDate(n.getDate()-dow)
      setStart(s);setEnd(e)
    }},
    {label:"Last 2 weeks",fn:()=>{const e=new Date(),s=new Date();s.setDate(s.getDate()-13);setStart(s);setEnd(e)}},
    {label:"This month", fn:()=>{const n=new Date();setStart(new Date(n.getFullYear(),n.getMonth(),1));setEnd(new Date(n.getFullYear(),n.getMonth()+1,0))}},
    {label:"Last month", fn:()=>{const n=new Date();setStart(new Date(n.getFullYear(),n.getMonth()-1,1));setEnd(new Date(n.getFullYear(),n.getMonth(),0))}},
  ]

  function apply(){
    if(!start)return
    const s=fmtShortRange(start),e=end?fmtShortRange(end):s
    onApply(`${s} - ${e}`)
  }

  return(
    <motion.div initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:0.15}}
      className="absolute left-0 top-14 z-30 bg-white rounded-2xl border border-slate-200 shadow-2xl flex overflow-hidden" style={{minWidth:720}}>
      {/* Dual calendars left */}
      <div className="flex">
        <DualCalGrid year={lY} month={lM} onNav={(y,m)=>{setLY(y);setLM(m)}}
          start={start} end={end} hover={hover} onSelect={select} onHover={setHover} showFooter/>
        <DualCalGrid year={rY} month={rM} onNav={(y,m)=>{setLY(m===0?y-1:y);setLM(m===0?11:m-1)}}
          start={start} end={end} hover={hover} onSelect={select} onHover={setHover} showFooter/>
      </div>
      {/* Presets right */}
      <div className="flex flex-col gap-1 p-4 border-l border-slate-100 min-w-[130px]">
        {PRESETS.map(p=>(
          <button key={p.label} onClick={()=>{p.fn();setActivePreset(p.label)}}
            className={cn("px-3 py-2 text-sm rounded-lg text-left transition-colors font-medium",
              activePreset===p.label?"bg-blue-500 text-white":"text-slate-600 hover:bg-slate-100")}>
            {p.label}
          </button>
        ))}
        <div className="mt-auto pt-3 flex gap-2">
          <button onClick={apply} className="flex-1 py-2 rounded-xl text-sm font-bold text-white" style={{background:"#22b573"}}>Apply</button>
          <button onClick={onCancel} className="flex-1 py-2 rounded-xl text-sm font-medium text-slate-600 border border-slate-200 hover:bg-slate-50 transition-colors">Cancel</button>
        </div>
      </div>
    </motion.div>
  )
}

// ─── Category dropdown with search ───────────────────────────────────────────

function CategoryDropdown({value,onChange}:{value:string;onChange:(v:string)=>void}){
  const [open,setOpen]=useState(false)
  const [search,setSearch]=useState("")
  const filtered=CATEGORIES.filter(c=>c.toLowerCase().includes(search.toLowerCase()))

  return(
    <div className="relative">
      <button onClick={()=>setOpen(v=>!v)}
        className={cn("w-full flex items-center justify-between px-3 py-2.5 border rounded-lg text-sm bg-white transition-colors",
          open?"border-blue-400 ring-1 ring-blue-400":"border-slate-200 hover:border-slate-300")}>
        <span className={value?"text-slate-700":"text-slate-400"}>{value||"Select a category"}</span>
        <ChevronDown className={cn("w-4 h-4 text-slate-400 transition-transform",open&&"rotate-180")}/>
      </button>
      <AnimatePresence>
        {open&&(
          <>
            <div className="fixed inset-0 z-10" onClick={()=>{setOpen(false);setSearch("")}}/>
            <motion.div initial={{opacity:0,y:-4}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-4}} transition={{duration:0.12}}
              className="absolute left-0 top-full z-20 w-full bg-white rounded-xl border border-blue-400 shadow-lg overflow-hidden">
              {/* Header row matching screenshot */}
              <div className="flex items-center justify-between px-3 py-2.5 border-b border-slate-100">
                <span className="text-sm text-slate-400">Select a category</span>
                <ChevronDown className="w-4 h-4 text-slate-400 rotate-180"/>
              </div>
              {/* Search */}
              <div className="px-2 py-2 border-b border-slate-100">
                <input autoFocus value={search} onChange={e=>setSearch(e.target.value)}
                  className="w-full px-2 py-1.5 text-sm border border-slate-200 rounded focus:outline-none focus:border-blue-400"/>
              </div>
              {/* Options */}
              <div className="max-h-52 overflow-y-auto">
                {filtered.length===0?(
                  <p className="px-3 py-3 text-sm text-slate-400">No results</p>
                ):filtered.map((cat,i)=>(
                  <button key={cat} onClick={()=>{onChange(cat);setOpen(false);setSearch("")}}
                    className={cn("w-full text-left px-4 py-3 text-sm transition-colors",
                      i===0?"bg-slate-50 text-slate-700":
                      cat===value?"bg-blue-50 text-blue-600 font-medium":
                      "text-slate-700 hover:bg-slate-50")}>
                    {cat}
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Project dropdown ─────────────────────────────────────────────────────────

function ProjectDropdown({value,onChange}:{value:string;onChange:(v:string)=>void}){
  const [open,setOpen]=useState(false)
  return(
    <div className="relative">
      <button onClick={()=>setOpen(v=>!v)}
        className={cn("w-full flex items-center justify-between px-3 py-2.5 border rounded-lg text-sm bg-white transition-colors",
          open?"border-blue-400 ring-1 ring-blue-400":"border-slate-200 hover:border-slate-300")}>
        <span className={value?"text-slate-700":"text-slate-400"}>{value||"Select project"}</span>
        <ChevronDown className="w-4 h-4 text-slate-400"/>
      </button>
      <AnimatePresence>
        {open&&(
          <>
            <div className="fixed inset-0 z-10" onClick={()=>setOpen(false)}/>
            <motion.div initial={{opacity:0,y:-4}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-4}} transition={{duration:0.1}}
              className="absolute left-0 top-full mt-1 z-20 w-full bg-white rounded-xl border border-slate-100 shadow-lg py-1 max-h-48 overflow-y-auto">
              {PROJECTS_LIST.map(p=>(
                <button key={p} onClick={()=>{onChange(p);setOpen(false)}}
                  className={cn("w-full flex items-center justify-between px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50 transition-colors",
                    p===value&&"font-medium text-blue-600 bg-blue-50")}>
                  {p}{p===value&&<Check className="w-3.5 h-3.5 text-blue-500"/>}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Receipt SVG illustration ─────────────────────────────────────────────────

function ReceiptIllustration({size=120}:{size?:number}){
  return(
    <svg width={size} height={size*1.1} viewBox="0 0 120 132" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Back blue page */}
      <rect x="28" y="18" width="72" height="90" rx="4" fill="#3f51b5" opacity="0.8" transform="rotate(-8 28 18)"/>
      {/* Main white receipt */}
      <rect x="22" y="14" width="72" height="95" rx="4" fill="#f5f5f5" stroke="#e0e0e0" strokeWidth="1"/>
      {/* Hole punches */}
      <circle cx="30" cy="26" r="3" fill="#bdbdbd"/>
      <circle cx="30" cy="80" r="3" fill="#bdbdbd"/>
      {/* "Receipt" text */}
      <rect x="34" y="38" width="42" height="6" rx="2" fill="#9e9e9e"/>
      {/* Line items */}
      <rect x="34" y="52" width="50" height="4" rx="1.5" fill="#bdbdbd"/>
      <rect x="34" y="60" width="44" height="4" rx="1.5" fill="#bdbdbd"/>
      <rect x="34" y="68" width="36" height="3" rx="1.5" fill="#e0e0e0"/>
      <rect x="34" y="74" width="40" height="3" rx="1.5" fill="#e0e0e0"/>
      {/* Dollar sign */}
      <text x="34" y="104" fontSize="22" fontWeight="700" fill="#4caf50">$</text>
      {/* Corner fold */}
      <path d="M72 95 L86 95 L86 109 Z" fill="#e0e0e0"/>
    </svg>
  )
}

// ─── Add Expense modal ────────────────────────────────────────────────────────

function AddExpenseModal({onClose,onSave}:{
  onClose:()=>void
  onSave:(e:Omit<Expense,"id"|"status">)=>void
}){
  const [description,setDescription]=useState("")
  const [date,setDate]=useState<Date>(new Date(2026,2,22))
  const [showDate,setShowDate]=useState(false)
  const [amount,setAmount]=useState("")
  const [category,setCategory]=useState("")
  const [project,setProject]=useState("")
  const [notes,setNotes]=useState("")
  const [billable,setBillable]=useState(false)
  const [receiptFile,setReceiptFile]=useState<string|null>(null)
  const [dragging,setDragging]=useState(false)
  const fileRef=useRef<HTMLInputElement>(null)

  function save(){
    if(!description.trim()||!amount)return
    const av=Object.entries(MEMBER_AVATARS).find(()=>true)!
    onSave({
      member:"Sarah Johnson",memberAvatar:"SJ",memberColor:"#6366f1",
      date:fmtFull(date).replace(/,\s\d{4}/,", 2026"),
      description,amount:parseFloat(amount)||0,
      category,project,billable,receipt:receiptFile??undefined,
    })
    onClose()
  }

  const inputCls="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition-colors"

  return(
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <motion.div initial={{scale:0.96,y:8}} animate={{scale:1,y:0}} exit={{scale:0.96}} transition={{duration:0.18}}
        className="bg-white rounded-2xl w-full max-w-[900px] shadow-2xl flex flex-col max-h-[90vh]" onClick={e=>e.stopPropagation()}>

        {/* Header */}
        <div className="flex items-center justify-between px-7 pt-6 pb-4 shrink-0">
          <h2 className="text-xl font-bold text-slate-800">New expense</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
            <X className="w-5 h-5 text-slate-400"/>
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left form */}
          <div className="flex-1 px-7 pb-6 overflow-y-auto space-y-4">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">DESCRIPTION*</label>
              <input value={description} onChange={e=>setDescription(e.target.value)} placeholder="Description" className={inputCls}/>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">DATE*</label>
                <div className="relative">
                  <div onClick={()=>setShowDate(v=>!v)}
                    className={cn("flex items-center justify-between px-3 py-2.5 border rounded-lg cursor-pointer hover:border-blue-400 transition-colors bg-white",
                      showDate?"border-blue-400 ring-1 ring-blue-400":"border-slate-200")}>
                    <span className="text-sm text-slate-700">{fmtFull(date)}</span>
                    <Calendar className="w-5 h-5 text-blue-500 shrink-0 ml-2"/>
                  </div>
                  <AnimatePresence>
                    {showDate&&(
                      <>
                        <div className="fixed inset-0 z-20" onClick={()=>setShowDate(false)}/>
                        <SingleDatePicker value={date} onChange={d=>{setDate(d)}} onClose={()=>setShowDate(false)}/>
                      </>
                    )}
                  </AnimatePresence>
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">AMOUNT*</label>
                <div className="flex">
                  <input type="number" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="Amount" min={0}
                    className="flex-1 min-w-0 px-3 py-2.5 border border-r-0 border-slate-200 rounded-l-lg text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-blue-400 transition-colors"/>
                  <span className="px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-r-lg text-sm text-slate-500 font-medium shrink-0">USD</span>
                </div>
              </div>
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">CATEGORY*</label>
              <CategoryDropdown value={category} onChange={setCategory}/>
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">PROJECT</label>
              <ProjectDropdown value={project} onChange={setProject}/>
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">NOTES</label>
              <textarea value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Notes" rows={4}
                className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-700 placeholder:text-slate-400 resize-y focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition-colors"/>
            </div>
            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <div onClick={()=>setBillable(v=>!v)}
                className={cn("w-4 h-4 rounded border-2 flex items-center justify-center transition-colors cursor-pointer shrink-0",
                  billable?"bg-blue-500 border-blue-500":"border-slate-300")}>
                {billable&&<Check className="w-2.5 h-2.5 text-white"/>}
              </div>
              <span className="text-sm text-slate-700">Billable</span>
            </label>
          </div>

          {/* Right receipt upload */}
          <div className="w-72 px-6 py-6 border-l border-slate-100 flex flex-col shrink-0">
            <div
              onDragOver={e=>{e.preventDefault();setDragging(true)}}
              onDragLeave={()=>setDragging(false)}
              onDrop={e=>{e.preventDefault();setDragging(false);const f=e.dataTransfer.files[0];if(f)setReceiptFile(f.name)}}
              onClick={()=>fileRef.current?.click()}
              className={cn("flex-1 flex flex-col items-center justify-center border-2 border-dashed rounded-xl cursor-pointer transition-colors p-4 text-center",
                dragging?"border-blue-400 bg-blue-50":"border-slate-200 bg-slate-50/50 hover:border-blue-300")}
            >
              <input ref={fileRef} type="file" className="hidden" onChange={e=>{const f=e.target.files?.[0];if(f)setReceiptFile(f.name)}}/>
              {receiptFile?(
                <div className="space-y-2">
                  <ReceiptIllustration size={80}/>
                  <p className="text-sm font-medium text-blue-500 break-all">{receiptFile}</p>
                  <button type="button" onClick={e=>{e.stopPropagation();setReceiptFile(null)}} className="text-xs text-red-400 hover:text-red-500">Remove</button>
                </div>
              ):(
                <>
                  <ReceiptIllustration size={90}/>
                  <p className="text-sm text-slate-500 mt-3 leading-relaxed">Drag and drop your receipt here or browse to upload.</p>
                  <button type="button"
                    className="mt-4 px-5 py-2 border border-blue-400 text-blue-500 text-sm font-semibold rounded-lg hover:bg-blue-50 transition-colors">
                    Browse files
                  </button>
                  <p className="text-xs text-slate-400 mt-3 leading-relaxed">
                    Accepted file formats<br/>JPG, JPEG, PNG, GIF, PDF, HTML, TXT, RTF,<br/>DOC, DOCX, HTM, TIFF, TIF, and XML.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-7 py-4 border-t border-slate-100 shrink-0">
          <button onClick={onClose} className="px-5 py-2.5 text-sm font-medium text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">Cancel</button>
          <button onClick={save} disabled={!description.trim()||!amount}
            className="px-7 py-2.5 bg-blue-500 text-white text-sm font-semibold rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
            Save
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ─── Status badge ─────────────────────────────────────────────────────────────

function StatusBadge({status}:{status:ExpenseTab}){
  const cfg:{[k in ExpenseTab]:{bg:string;text:string;label:string}}={
    uninvoiced:{bg:"bg-amber-50",  text:"text-amber-700", label:"Uninvoiced"},
    invoiced:  {bg:"bg-blue-50",   text:"text-blue-600",  label:"Invoiced"  },
    paid:      {bg:"bg-emerald-50",text:"text-emerald-700",label:"Paid"      },
    all:       {bg:"bg-slate-100", text:"text-slate-600", label:"All"       },
  }
  const c=cfg[status]
  return <span className={cn("px-2.5 py-1 rounded-full text-xs font-semibold",c.bg,c.text)}>{c.label}</span>
}

// ─── Member avatar ────────────────────────────────────────────────────────────

function Avatar({av,color}:{av:string;color:string}){
  return(
    <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0"
      style={{backgroundColor:color}}>{av}</div>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────

const TABS:Array<{key:ExpenseTab;label:string}>=[
  {key:"uninvoiced",label:"UNINVOICED"},
  {key:"invoiced",  label:"INVOICED"  },
  {key:"paid",      label:"PAID"      },
  {key:"all",       label:"ALL"       },
]

export function ExpensesPage(){
  const [tab,setTab]=useState<ExpenseTab>("uninvoiced")
  const [dateLabel,setDateLabel]=useState("Sun, Mar 1, 2026 - Tue, Mar 31, 2026")
  const [showDate,setShowDate]=useState(false)
  const [showModal,setShowModal]=useState(false)
  const [expenses,setExpenses]=useState<Expense[]>(MOCK_EXPENSES)

  const filtered=useMemo(()=>
    tab==="all"?expenses:expenses.filter(e=>e.status===tab),
  [expenses,tab])

  const total=useMemo(()=>filtered.reduce((s,e)=>s+e.amount,0),[filtered])

  const counts=useMemo(()=>({
    uninvoiced:expenses.filter(e=>e.status==="uninvoiced").length,
    invoiced:  expenses.filter(e=>e.status==="invoiced").length,
    paid:      expenses.filter(e=>e.status==="paid").length,
    all:       expenses.length,
  }),[expenses])

  function addExpense(e:Omit<Expense,"id"|"status">){
    setExpenses(prev=>[...prev,{...e,id:`e${Date.now()}`,status:tab==="all"?"uninvoiced":tab}])
  }

  return(
    <div className="min-h-screen bg-white">
      <div className="max-w-[1300px] mx-auto px-8 py-8 space-y-5">

        {/* Header */}
        <h1 className="text-3xl font-light text-slate-800">Expenses</h1>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 gap-6">
          {TABS.map(t=>(
            <button key={t.key} onClick={()=>setTab(t.key)}
              className={cn("pb-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap",
                tab===t.key?"border-blue-500 text-blue-500":"border-transparent text-slate-400 hover:text-slate-600")}>
              {t.label} ({counts[t.key]})
            </button>
          ))}
        </div>

        {/* Date + Total + Add */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-6">
            {/* Date picker */}
            <div className="relative">
              <div onClick={()=>setShowDate(v=>!v)}
                className={cn("flex items-center justify-between gap-3 px-4 py-2.5 border rounded-lg cursor-pointer hover:border-blue-300 transition-colors bg-white w-80",
                  showDate?"border-blue-400 ring-1 ring-blue-400":"border-slate-200")}>
                <span className="text-sm text-slate-600 truncate">{dateLabel}</span>
                <Calendar className="w-5 h-5 text-blue-500 shrink-0"/>
              </div>
              <AnimatePresence>
                {showDate&&(
                  <>
                    <div className="fixed inset-0 z-20" onClick={()=>setShowDate(false)}/>
                    <DualDateRangePicker onApply={l=>{setDateLabel(l);setShowDate(false)}} onCancel={()=>setShowDate(false)}/>
                  </>
                )}
              </AnimatePresence>
            </div>
            {/* Total */}
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">TOTAL</div>
              <div className="text-2xl font-bold text-emerald-500 mt-0.5">
                ${total.toLocaleString("en-US",{minimumFractionDigits:2})}
              </div>
            </div>
          </div>

          {/* Add expense */}
          <button onClick={()=>setShowModal(true)}
            className="px-6 py-2.5 text-sm font-semibold text-white rounded-xl transition-colors"
            style={{background:"linear-gradient(90deg,#29b6f6,#1e88e5)"}}>
            Add expense
          </button>
        </div>

        {/* Table */}
        <div>
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200">
                {["Member","Date","Description","Amount","Category","Project","Status"].map(h=>(
                  <th key={h} className="text-left pb-3 text-sm font-semibold text-slate-700 pr-5">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length===0?(
                <tr>
                  <td colSpan={7} className="py-20 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <ReceiptIllustration size={110}/>
                      <p className="text-base text-slate-400">There are no expenses</p>
                    </div>
                  </td>
                </tr>
              ):filtered.map((exp,i)=>(
                <motion.tr key={exp.id} initial={{opacity:0,y:4}} animate={{opacity:1,y:0}} transition={{delay:i*0.03}}
                  className="hover:bg-slate-50/60 transition-colors cursor-pointer">
                  <td className="py-3.5 pr-5">
                    <div className="flex items-center gap-2.5">
                      <Avatar av={exp.memberAvatar} color={exp.memberColor}/>
                      <span className="text-sm text-slate-700 font-medium">{exp.member}</span>
                    </div>
                  </td>
                  <td className="py-3.5 pr-5 text-sm text-slate-600 whitespace-nowrap">{exp.date}</td>
                  <td className="py-3.5 pr-5">
                    <div>
                      <span className="text-sm text-slate-700">{exp.description}</span>
                      {exp.billable&&<span className="ml-2 text-[10px] bg-blue-50 text-blue-500 px-1.5 py-0.5 rounded font-semibold">Billable</span>}
                    </div>
                  </td>
                  <td className="py-3.5 pr-5 text-sm font-semibold text-slate-700">
                    ${exp.amount.toLocaleString("en-US",{minimumFractionDigits:2})}
                  </td>
                  <td className="py-3.5 pr-5 text-sm text-slate-600">{exp.category||"—"}</td>
                  <td className="py-3.5 pr-5 text-sm text-slate-600">{exp.project||"—"}</td>
                  <td className="py-3.5">
                    <StatusBadge status={exp.status}/>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add expense modal */}
      <AnimatePresence>
        {showModal&&<AddExpenseModal onClose={()=>setShowModal(false)} onSave={addExpense}/>}
      </AnimatePresence>
    </div>
  )
}
