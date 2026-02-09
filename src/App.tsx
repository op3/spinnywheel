import { useState, useEffect, useCallback, useRef } from 'react'
import { Wheel } from './components/Wheel/Wheel'
import { Pointer } from './components/Pointer/Pointer'
import { Controls } from './components/Controls/Controls'
import { Confetti } from './components/Confetti/Confetti'
import styles from './App.module.less'

const SPIN_DURATION = 8000

export function App() {
  const [names, setNames] = useState<string[]>(['Alice', 'Bob', 'Charlie', 'Diana', 'Eve'])
  const [rotation, setRotation] = useState(0)
  const [isSpinning, setIsSpinning] = useState(false)
  const [winner, setWinner] = useState<string | null>(null)
  const [velocity, setVelocity] = useState(0)
  
  const animationRef = useRef<number | undefined>(undefined)

  const updateURL = useCallback((newNames: string[]) => {
    const validNames = newNames.filter((name) => name.trim() !== '')
    if (validNames.length > 0) {
      const encoded = btoa(JSON.stringify(validNames))
      window.location.hash = `#names=${encoded}`
    } else {
      window.location.hash = ''
    }
  }, [])

  useEffect(() => {
    const hash = window.location.hash
    if (hash.startsWith('#names=')) {
      try {
        const encoded = hash.slice(7)
        const decoded = atob(encoded)
        const decodedNames = JSON.parse(decoded)
        if (Array.isArray(decodedNames)) {
          setNames(decodedNames)
        }
      } catch (err) {
        console.error('Failed to parse names from URL:', err)
      }
    }
  }, [])

  const handleNamesChange = useCallback(
    (newNames: string[]) => {
      setNames(newNames)
      updateURL(newNames)
      if (winner) {
        setWinner(null)
      }
    },
    [updateURL, winner]
  )

  const handleSpin = useCallback(() => {
    const validNames = names.filter((name) => name.trim() !== '')
    if (isSpinning || validNames.length === 0) return

    setWinner(null)
    setIsSpinning(true)
    setVelocity(0)

    let currentRotation = rotation
    const startTime = performance.now()
    let lastTime = startTime

    const randomDuration = SPIN_DURATION + (Math.random() - 0.5) * 2000

    const segmentAngle = 360 / validNames.length

    const totalRotations = 8 + Math.floor(Math.random() * 4)
    const baseRotation = totalRotations * 360

    const spinAnimation = (timestamp: number) => {
      const elapsed = timestamp - startTime
      const progress = elapsed / randomDuration

      if (progress >= 1) {
        const finalRotation = currentRotation

        const angleAtArrow = (270 - finalRotation) % 360
        const normalizedAngle = angleAtArrow < 0 ? angleAtArrow + 360 : angleAtArrow
        const winnerIndex = Math.floor(normalizedAngle / segmentAngle)

        setRotation(finalRotation)
        setVelocity(0)
        setIsSpinning(false)
        setWinner(validNames[winnerIndex])
        return
      }

      let velocity
      if (progress < 0.1) {
        const p = progress / 0.1
        velocity = (baseRotation / randomDuration) * (0.1 + 0.9 * p)
      } else {
        const p = (progress - 0.1) / 0.9
        velocity = (baseRotation / randomDuration) * (1 - Math.pow(p, 1.5))
      }

      const dt = timestamp - lastTime
      lastTime = timestamp

      currentRotation += velocity * dt

      setRotation(currentRotation)
      setVelocity(velocity)

      animationRef.current = requestAnimationFrame(spinAnimation)
    }

    animationRef.current = requestAnimationFrame(spinAnimation)
  }, [isSpinning, names, rotation])

  const handleCancelSpin = useCallback(() => {
    if (!isSpinning) return
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current)
    }
    setIsSpinning(false)
    setVelocity(0)
    setWinner(null)
  }, [isSpinning])

  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [])

  return (
    <div className={styles.app} role="application" aria-label="Random name picker spinner">
      <div className={styles.liveAnnouncements}>
        {isSpinning && <div aria-live="assertive" aria-atomic="true">Spinning the wheel...</div>}
        {winner && (
          <div aria-live="assertive" aria-atomic="true">
            Winner is {winner}! Congratulations!
          </div>
        )}
      </div>

      <div className={styles.wheelContainer}>
        <Pointer />
        <Wheel names={names} rotation={rotation} angularVelocity={velocity} />
      </div>

      <Controls
        names={names}
        onNamesChange={handleNamesChange}
        onSpin={handleSpin}
        onCancelSpin={handleCancelSpin}
        isSpinning={isSpinning}
      />

      {winner && <Confetti isShowing={true} />}
      <div className={styles.winnerAnnouncement}>
        {winner && (
          <span className={styles.winnerText}>
            Congratulations! Winner is <span className={styles.winnerName}>{winner}</span>
          </span>
        )}
      </div>
    </div>
  )
}