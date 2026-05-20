"use client"

import React, { useState, useEffect, useRef, useCallback, useMemo, type JSX } from "react"
import Image from "next/image"
import Autoplay from "embla-carousel-autoplay"
import { ChevronRight } from "lucide-react"
import {
  AnimatePresence,
  MotionProps,
  Variants,
  motion,
  useAnimation,
} from "framer-motion"

import { cn } from "@/lib/utils"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/Desktop-APP/ui/carousel"

export function useDelayedLoading(realLoading: boolean) {
  const [loading, setLoading] = useState(true)
  const mountTime = useRef(Date.now())

  useEffect(() => {
    if (!realLoading) {
      const elapsed = Date.now() - mountTime.current
      const remainingTo10s = Math.max(0, 10000 - elapsed)
      const delay = Math.max(remainingTo10s, 5000)
      
      const t = setTimeout(() => {
        setLoading(false)
      }, delay)
      return () => clearTimeout(t)
    } else {
      setLoading(true)
    }
  }, [realLoading])

  return loading
}

// ----------------------------------------------------------------------------
// Carousel UI Components
// ----------------------------------------------------------------------------

interface Tip {
  text: string
  image: string
  url?: string
}

export interface ComponentProps {
  tips?: Tip[]
  className?: string
  autoplayInterval?: number
  showNavigation?: boolean
  showIndicators?: boolean
  showProgress?: boolean
  aspectRatio?: "video" | "square" | "wide"
  textPosition?: "top" | "bottom"
  onTipChange?: (index: number) => void
  backgroundTips?: boolean
  backgroundGradient?: boolean
  shuffleTips?: boolean
  animateText?: boolean
  isDark?: boolean
}

const defaultTips: Tip[] = [
  {
    text: "Virtual Tracker Hub. Advanced project management tailored for your workflow.",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1080&q=75",
  },
  {
    text: "Real-time shifts and budgets tracking right in your dashboard.",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1080&q=75",
  },
  {
    text: "Team collaboration made beautifully simple.",
    image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1080&q=75",
  },
]

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

const carouselVariants: Variants = {
  enter: (direction: number) => ({
    x: direction > 0 ? "100%" : "-100%",
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction < 0 ? "100%" : "-100%",
    opacity: 0,
  }),
}

const textVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { delay: 0.3, duration: 0.5 } },
}

const aspectRatioClasses = {
  video: "aspect-video",
  square: "aspect-square",
  wide: "aspect-[2/1]",
}

/** White floating card — matches the “Connecting securely” pill at top-right */
const LOADING_FLOAT_CARD =
  "bg-white shadow-[0px_10px_30px_rgba(0,0,0,0.2)]"

type TextScrambleProps = {
  children: string
  duration?: number
  speed?: number
  characterSet?: string
  as?: React.ElementType
  className?: string
  trigger?: boolean
  onScrambleComplete?: () => void
} & MotionProps

const defaultChars =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"

function TextScramble({
  children,
  duration = 0.8,
  speed = 0.04,
  characterSet = defaultChars,
  className,
  as: Element = "p",
  trigger = true,
  onScrambleComplete,
  ...props
}: TextScrambleProps) {
  const MotionComponent = useMemo(
    () => motion.create(Element as keyof JSX.IntrinsicElements),
    [Element],
  )
  const [displayText, setDisplayText] = useState(children)
  const [isAnimating, setIsAnimating] = useState(false)
  const text = children

  const scramble = useCallback(async () => {
    if (isAnimating) return
    setIsAnimating(true)

    const steps = duration / speed
    let step = 0

    const interval = setInterval(() => {
      let scrambled = ""
      const progress = step / steps

      for (let i = 0; i < text.length; i++) {
        if (text[i] === " ") {
          scrambled += " "
          continue
        }

        if (progress * text.length > i) {
          scrambled += text[i]
        } else {
          scrambled +=
            characterSet[Math.floor(Math.random() * characterSet.length)]
        }
      }

      setDisplayText(scrambled)
      step++

      if (step > steps) {
        clearInterval(interval)
        setDisplayText(text)
        setIsAnimating(false)
        onScrambleComplete?.()
      }
    }, speed * 1000)
    return () => clearInterval(interval)
  }, [isAnimating, duration, speed, text, characterSet, onScrambleComplete])

  useEffect(() => {
    if (!trigger) return
    let clearScramble: (()=> void) | undefined;
    scramble().then(clear => clearScramble = clear);
    return () => {
        if(clearScramble) clearScramble()
    }
  }, [trigger, scramble])

  return (
    <MotionComponent className={className} {...props}>
      {displayText}
    </MotionComponent>
  )
}

export function ShapeLoader({
  onTipChange,
  className,
  tips = defaultTips,
  showProgress = true,
  aspectRatio = "video",
  showNavigation = false,
  showIndicators = true,
  backgroundTips = false,
  textPosition = "bottom",
  autoplayInterval = 4500,
  backgroundGradient = true,
  shuffleTips = false,
  animateText = true,
  isDark = true,
}: ComponentProps) {
  const [progress, setProgress] = useState(0)
  const [api, setApi] = useState<CarouselApi>()
  const [current, setCurrent] = useState(0)
  const [direction, setDirection] = useState(0)
  const controls = useAnimation()
  const [displayTips] = useState(() =>
    shuffleTips ? shuffleArray(tips) : tips
  )

  const autoplay = Autoplay({
    delay: autoplayInterval,
    stopOnInteraction: false,
  })

  useEffect(() => {
    if (!api) {
      return
    }

    setCurrent(api.selectedScrollSnap())
    setDirection(
      api.scrollSnapList().indexOf(api.selectedScrollSnap()) - current
    )

    const onSelect = () => {
      const newIndex = api.selectedScrollSnap()
      setCurrent(newIndex)
      setDirection(api.scrollSnapList().indexOf(newIndex) - current)
      onTipChange?.(newIndex)
    }

    api.on("select", onSelect)

    return () => {
      api.off("select", onSelect)
    }
  }, [api, current, onTipChange])

  useEffect(() => {
    if (!showProgress) return

    const timer = setInterval(() => {
      setProgress((oldProgress) => {
        if (oldProgress === 100) {
          return 0
        }
        const diff = 2
        return Math.min(oldProgress + diff, 100)
      })
    }, autoplayInterval / 50)

    return () => {
      clearInterval(timer)
    }
  }, [showProgress, autoplayInterval])

  useEffect(() => {
    if (progress === 100) {
      controls.start({ scaleX: 0 }).then(() => {
        setProgress(0)
        controls.set({ scaleX: 1 })
      })
    } else {
      controls.start({ scaleX: progress / 100 })
    }
  }, [progress, controls])

  const handleSelect = useCallback(
    (index: number) => {
      api?.scrollTo(index)
    },
    [api]
  )

  return (
    <div className={cn("fixed inset-0 z-[9999] overflow-hidden transition-colors duration-300", isDark ? "bg-[#0a0a0a]" : "bg-white")}>
      
      {/* SVG Gooey Filter for the loading dots */}
      <svg width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }}>
        <defs>
          <filter id="goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" result="goo" />
          </filter>
        </defs>
      </svg>

      <style>{`
        .goo-container {
          filter: url('#goo');
          position: relative;
          width: 80px;
          height: 80px;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: spin-container 6s linear infinite;
        }
        .dot {
          position: absolute;
          width: 24px;
          height: 24px;
          border-radius: 50%;
        }
        .dot-1 {
          background: #3b82f6; /* Blue */
          animation: orbit-1 3s infinite ease-in-out;
        }
        .dot-2 {
          background: #8b5cf6; /* Purple */
          animation: orbit-2 3s infinite ease-in-out;
        }
        .dot-3 {
          background: #ec4899; /* Pink */
          animation: orbit-3 3s infinite ease-in-out;
        }

        @keyframes orbit-1 {
          0%, 100% { transform: translate(0, 0) scale(1.5); }
          50% { transform: translate(0, -24px) scale(1); }
        }
        @keyframes orbit-2 {
          0%, 100% { transform: translate(0, 0) scale(1.5); }
          50% { transform: translate(21px, 12px) scale(1); }
        }
        @keyframes orbit-3 {
          0%, 100% { transform: translate(0, 0) scale(1.5); }
          50% { transform: translate(-21px, 12px) scale(1); }
        }
        @keyframes spin-container {
          100% { transform: rotate(360deg); }
        }
      `}</style>

      {/* Main App Loading Carousel */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-full h-full relative"
      >
        <div className="w-full h-full overflow-hidden">
          <Carousel
            setApi={setApi}
            plugins={[autoplay]}
            className="w-full h-full relative"
            opts={{
              loop: true,
            }}
          >
            <CarouselContent className="-ml-0 h-screen">
              <AnimatePresence initial={false} custom={direction}>
                {(displayTips || []).map((tip, index) => (
                  <CarouselItem key={index} className="h-screen basis-full pl-0">
                    <motion.div
                      variants={carouselVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      custom={direction}
                      transition={{ duration: 0.8, ease: "easeInOut" }}
                      className="relative h-screen w-full overflow-hidden"
                    >
                      <Image
                        src={tip.image}
                        alt={`Visual representation for tip: ${tip.text}`}
                        fill
                        className="object-cover"
                        priority
                      />
                      {backgroundGradient && (
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent pointer-events-none" />
                      )}
                    </motion.div>
                  </CarouselItem>
                ))}
              </AnimatePresence>
            </CarouselContent>
            
            {showNavigation && (
              <>
                <CarouselPrevious className="absolute left-6 top-1/2 -translate-y-1/2 z-20" />
                <CarouselNext className="absolute right-6 top-1/2 -translate-y-1/2 z-20" />
              </>
            )}
          </Carousel>
          
          <div className="absolute bottom-0 left-0 right-0 z-20 p-8 md:p-12 pointer-events-none">
            <div
              className={cn(
                "pointer-events-auto flex max-w-2xl flex-col gap-4 rounded-3xl px-6 py-5 md:px-8 md:py-6",
                LOADING_FLOAT_CARD,
              )}
            >
              <div className="min-h-[60px] text-xl font-semibold tracking-tight text-slate-800 md:text-2xl">
                  {animateText ? (
                    <TextScramble
                      key={displayTips[current]?.text}
                      duration={1.2}
                      characterSet=". "
                    >
                      {displayTips[current]?.text || ""}
                    </TextScramble>
                  ) : (
                    displayTips[current]?.text
                  )}
              </div>
              
              {showIndicators ? (
                <div className="flex w-full space-x-2 overflow-x-auto pb-0.5 sm:w-auto">
                  {(displayTips || []).map((_, index) => (
                    <motion.button
                      key={index}
                      className={cn(
                        "h-1.5 w-8 shrink-0 rounded-full",
                        index === current ? "bg-blue-500" : "bg-slate-200",
                      )}
                      initial={false}
                      animate={{
                        backgroundColor: index === current ? "#3b82f6" : "#e2e8f0",
                      }}
                      transition={{ duration: 0.5 }}
                      onClick={() => handleSelect(index)}
                      aria-label={`Go to tip ${index + 1}`}
                    />
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>
        
        {/* "Top Right" Element */}
        <div className="absolute top-8 right-8 z-30 pointer-events-none">
          <div className={cn("flex items-center gap-2 rounded-full px-5 py-2.5", LOADING_FLOAT_CARD)}>
             <div className="flex items-center justify-center w-10 h-10 -ml-2">
                <div className="goo-container scale-[0.4] origin-center">
                  <div className="dot dot-1" />
                  <div className="dot dot-2" />
                  <div className="dot dot-3" />
                </div>
             </div>
             <span className="text-slate-800 font-bold tracking-tight pr-2">Connecting securely...</span>
          </div>
        </div>

      </motion.div>
    </div>
  )
}
