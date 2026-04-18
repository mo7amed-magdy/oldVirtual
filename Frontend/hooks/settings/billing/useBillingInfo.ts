import { useState } from "react"

interface BillingInfoState {
  showReferral: boolean
  showCancel: boolean
  showUpgrade: boolean
  selectedPlan: string
  billingCycle: "monthly" | "yearly"
  cardNumber: string
  expiryDate: string
  cvv: string
  cardName: string
}

interface UseBillingInfoReturn extends BillingInfoState {
  setShowReferral: (value: boolean) => void
  setShowCancel: (value: boolean) => void
  setShowUpgrade: (value: boolean) => void
  setSelectedPlan: (value: string) => void
  setBillingCycle: (value: "monthly" | "yearly") => void
  setCardNumber: (value: string) => void
  setExpiryDate: (value: string) => void
  setCvv: (value: string) => void
  setCardName: (value: string) => void
}

export function useBillingInfo(): UseBillingInfoReturn {
  const [showReferral, setShowReferral] = useState(false)
  const [showCancel, setShowCancel] = useState(false)
  const [showUpgrade, setShowUpgrade] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState("team")
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly")
  const [cardNumber, setCardNumber] = useState("")
  const [expiryDate, setExpiryDate] = useState("")
  const [cvv, setCvv] = useState("")
  const [cardName, setCardName] = useState("")

  return {
    showReferral, setShowReferral,
    showCancel, setShowCancel,
    showUpgrade, setShowUpgrade,
    selectedPlan, setSelectedPlan,
    billingCycle, setBillingCycle,
    cardNumber, setCardNumber,
    expiryDate, setExpiryDate,
    cvv, setCvv,
    cardName, setCardName,
  }
}
