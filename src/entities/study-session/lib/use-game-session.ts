"use client"

import { useEffect } from "react"
import { useRecordStudySession } from "@/entities/study-session/lib/use-record-study-session"
import { useShake } from "@/shared/client/hooks/use-shake"
import { haptic } from "@/shared/client/lib/haptic"
import type { FinishStats } from "@/shared/client/types"

type UseGameSessionParams = {
  deckId: string
  isFinished: boolean
  timeLeft: number
  correct: number
  total: number
  onFinish: (stats: FinishStats) => void
}

const COMBO_STEP = 3

export function useGameSession({
  deckId,
  isFinished,
  timeLeft,
  correct,
  total,
  onFinish,
}: UseGameSessionParams) {
  const { shaking, trigger: triggerShake } = useShake()
  const { reset: resetRecording } = useRecordStudySession(deckId, isFinished)

  useEffect(() => {
    if (timeLeft !== 0) return
    triggerShake()
    haptic.notify("warning")
  }, [timeLeft, triggerShake])

  useEffect(() => {
    if (!isFinished) return
    resetRecording()
    onFinish({ correct, total })
  }, [isFinished, correct, total, onFinish, resetRecording])

  const registerCorrect = (combo: number) => {
    if (combo >= COMBO_STEP && combo % COMBO_STEP === 0) {
      haptic.notify("success")
    } else {
      haptic.impact("light")
    }
  }

  const registerWrong = () => {
    triggerShake()
    haptic.notify("error")
  }

  return { shaking, registerCorrect, registerWrong }
}