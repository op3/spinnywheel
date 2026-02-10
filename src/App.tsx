import { useCallback, useEffect, useRef, useState } from 'react';
import styles from './App.module.less';
import { Confetti } from './components/Confetti/Confetti';
import { Controls } from './components/Controls/Controls';
import { Pointer } from './components/Pointer/Pointer';
import { Wheel } from './components/Wheel/Wheel';

const getInitialNames = (): string[] => {
  const hash = window.location.hash;
  if (hash.startsWith('#names=')) {
    try {
      const encoded = hash.slice(7);
      const decoded = atob(encoded);
      const decodedNames = JSON.parse(decoded);
      if (Array.isArray(decodedNames)) {
        return decodedNames;
      }
    } catch (err) {
      console.error('Failed to parse names from URL:', err);
    }
  }
  return ['Alice', 'Bob', 'Charlie', 'Diana', 'Eve'];
};

const SPIN_DURATION = 8000;

const SPIN_MESSAGES = [
  'Spin again.',
  'Again. Do it.',
  'One more spin',
  'Just one more spin, bro',
  'Trust the RNG',
  'Embrace randomness',
  'Spin harder',
  'For the science!',
  'Spin²',
  'Spin, win, repeat!',
  'Why not? Do it!',
  'Wheel goes brrr',
  'Yeet the wheel',
  'The wheel must spin',
  'Guaranteed 100% random',
  'sudo spin',
  'Have you tried spinnnig off and on?',
  'Works on my spin',
  'Wheeeee!',
  'Spin or draw 25',
  'This one will be different',
  'The wheel remembers everything',
  'You’re getting closer!',
  'Surely, you can’t stop now?',
  'Don’t pretend you’re done spinning',
  'Press here for more dopamine',
  'One more for statistical significance',
  'The wheel already chose',
  'The wheel is doing its best',
  'It do be spinning',
  'Wheel check',
];

const getSpinMessage = (spinCount: number): string => {
  if (spinCount === 0) return 'Spin';
  if (spinCount === 1) return 'Spin again.';

  const randomIndex = Math.floor(Math.random() * SPIN_MESSAGES.length);
  return SPIN_MESSAGES[randomIndex];
};

export function App() {
  const [names, setNames] = useState<string[]>(getInitialNames);
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [velocity, setVelocity] = useState(0);
  const [spinCount, setSpinCount] = useState(0);

  const animationRef = useRef<number | undefined>(undefined);

  const updateURL = useCallback((newNames: string[]) => {
    const validNames = newNames.filter((name) => name.trim() !== '');
    if (validNames.length > 0) {
      const encoded = btoa(JSON.stringify(validNames));
      window.location.hash = `#names=${encoded}`;
    } else {
      window.location.hash = '';
    }
  }, []);

  const handleNamesChange = useCallback(
    (newNames: string[]) => {
      setNames(newNames);
      updateURL(newNames);
      if (winner) {
        setWinner(null);
      }
    },
    [updateURL, winner],
  );

  const handleSpin = useCallback(() => {
    const validNames = names.filter((name) => name.trim() !== '');
    if (isSpinning || validNames.length === 0) return;

    setSpinCount((prev) => prev + 1);
    setWinner(null);
    setIsSpinning(true);
    setVelocity(0);

    let currentRotation = rotation;
    const startTime = performance.now();
    let lastTime = startTime;

    const randomDuration = SPIN_DURATION + (Math.random() - 0.5) * 2000;

    const segmentAngle = 360 / validNames.length;

    const totalRotations = 8 + Math.floor(Math.random() * 4);
    const baseRotation = totalRotations * 360;

    const spinAnimation = (timestamp: number) => {
      const elapsed = timestamp - startTime;
      const progress = elapsed / randomDuration;

      if (progress >= 1) {
        const finalRotation = currentRotation;

        const angleAtArrow = (270 - finalRotation) % 360;
        const normalizedAngle =
          angleAtArrow < 0 ? angleAtArrow + 360 : angleAtArrow;
        const winnerIndex = Math.floor(normalizedAngle / segmentAngle);

        setRotation(finalRotation);
        setVelocity(0);
        setIsSpinning(false);
        setWinner(validNames[winnerIndex]);
        return;
      }

      let velocity: number;
      if (progress < 0.1) {
        const p = progress / 0.1;
        velocity = (baseRotation / randomDuration) * (0.1 + 0.9 * p);
      } else {
        const p = (progress - 0.1) / 0.9;
        velocity = (baseRotation / randomDuration) * (1 - p ** 1.5);
      }

      const dt = timestamp - lastTime;
      lastTime = timestamp;

      currentRotation += velocity * dt;

      setRotation(currentRotation);
      setVelocity(velocity);

      animationRef.current = requestAnimationFrame(spinAnimation);
    };

    animationRef.current = requestAnimationFrame(spinAnimation);
  }, [isSpinning, names, rotation]);

  const handleCancelSpin = useCallback(() => {
    if (!isSpinning) return;
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    setIsSpinning(false);
    setVelocity(0);
    setWinner(null);
  }, [isSpinning]);

  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return (
    <div
      className={styles.app}
      role="application"
      aria-label="Random name picker spinner"
    >
      <div className={styles.liveAnnouncements}>
        {isSpinning && (
          <div aria-live="assertive" aria-atomic="true">
            Spinning the wheel...
          </div>
        )}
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
        spinMessage={getSpinMessage(spinCount)}
      />

      {winner && <Confetti isShowing={true} />}
      <div className={styles.winnerAnnouncement}>
        {winner && (
          <span className={styles.winnerText}>
            Congratulations! Winner is{' '}
            <span className={styles.winnerName}>{winner}</span>
          </span>
        )}
      </div>
    </div>
  );
}
