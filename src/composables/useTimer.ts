import { ref, computed } from 'vue'

export function useTimer(initialTimeLimit: number = 0) {
  const elapsedSeconds = ref(0)
  const isRunning = ref(false)
  const isPaused = ref(false)
  const timeLimit = ref(initialTimeLimit)
  let intervalId: ReturnType<typeof setInterval> | null = null

  const remainingSeconds = computed(() => {
    if (timeLimit.value <= 0) return Infinity
    return Math.max(0, timeLimit.value - elapsedSeconds.value)
  })

  const isTimeUp = computed(() => {
    return timeLimit.value > 0 && elapsedSeconds.value >= timeLimit.value
  })

  const formattedTime = computed(() => {
    const total = timeLimit.value > 0 ? remainingSeconds.value : elapsedSeconds.value
    const mins = Math.floor(total / 60)
    const secs = total % 60
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  })

  const isWarning = computed(() => {
    return timeLimit.value > 0 && remainingSeconds.value <= 30 && remainingSeconds.value > 0
  })

  function setTimeLimit(limit: number) {
    timeLimit.value = limit
  }

  function start() {
    if (isRunning.value) return
    isRunning.value = true
    isPaused.value = false
    intervalId = setInterval(() => {
      if (!isPaused.value) {
        elapsedSeconds.value++
      }
    }, 1000)
  }

  function pause() {
    isPaused.value = true
  }

  function resume() {
    isPaused.value = false
  }

  function stop() {
    if (intervalId) {
      clearInterval(intervalId)
      intervalId = null
    }
    isRunning.value = false
  }

  function reset() {
    stop()
    elapsedSeconds.value = 0
    isPaused.value = false
  }

  return {
    elapsedSeconds,
    isRunning,
    isPaused,
    timeLimit,
    remainingSeconds,
    isTimeUp,
    formattedTime,
    isWarning,
    setTimeLimit,
    start,
    pause,
    resume,
    stop,
    reset,
  }
}
