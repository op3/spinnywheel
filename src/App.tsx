import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
      if (encoded.length > 10000) {
        throw new Error('Hash too large');
      }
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

const getSpinMessage = (spinCount: number): string =>
  spinCount === 0
    ? 'Spin'
    : spinCount === 1
      ? 'Spin again.'
      : SPIN_MESSAGES[Math.floor(Math.random() * SPIN_MESSAGES.length)]!;

export const App = () => {
  const [names, setNames] = useState<string[]>(getInitialNames);
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [velocity, setVelocity] = useState(0);
  const [spinCount, setSpinCount] = useState(0);

  const animationRef = useRef<number | undefined>(undefined);

  const spinMessage = useMemo(() => getSpinMessage(spinCount), [spinCount]);

  const handleNamesChange = useCallback(
    (newNames: string[]) => {
      setNames(newNames);
      const validNames = newNames.filter((name) => name.trim() !== '');
      if (validNames.length > 0) {
        window.location.hash = `#names=${btoa(JSON.stringify(validNames))}`;
      } else {
        window.location.hash = '';
      }
      if (winner) {
        setWinner(null);
      }
    },
    [winner],
  );

  const handleSpin = useCallback(() => {
    if (isSpinning) return;

    setSpinCount((prev) => prev + 1);
    setWinner(null);
    setIsSpinning(true);
    setVelocity(0);

    let currentRotation = rotation;
    const startTime = performance.now();
    let lastTime = startTime;

    const randomDuration = SPIN_DURATION + (Math.random() - 0.5) * 2000;
    const allSegments =
      names.length > 0 ? names : Array.from({ length: 8 }, () => '');
    const segmentAngle = 360 / allSegments.length;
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
        const winnerName =
          allSegments[Math.floor(normalizedAngle / segmentAngle)]!;

        setRotation(finalRotation);
        setVelocity(0);
        setIsSpinning(false);
        setWinner(winnerName);
        return;
      }

      const velocity =
        (baseRotation / randomDuration) *
        (progress < 0.1
          ? 0.1 + 0.9 * (progress / 0.1)
          : 1 - ((progress - 0.1) / 0.9) ** 1.5);

      currentRotation += velocity * (timestamp - lastTime);
      lastTime = timestamp;

      setRotation(currentRotation);
      setVelocity(velocity);

      animationRef.current = requestAnimationFrame(spinAnimation);
    };

    animationRef.current = requestAnimationFrame(spinAnimation);
  }, [isSpinning, names, rotation]);

  const handleCancelSpin = useCallback(() => {
    if (!isSpinning) return;
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    setIsSpinning(false);
    setVelocity(0);
    setWinner(null);
  }, [isSpinning]);

  useEffect(
    () => () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    },
    [],
  );

  return (
    <div
      className={styles.app}
      role="application"
      aria-label="Random name picker spinner"
    >
      <div className={styles.wheelContainer}>
        <Pointer />
        <Wheel names={names} rotation={rotation} angularVelocity={velocity} />
      </div>

      <div className={styles.winnerAnnouncementWrapper}>
        {winner !== null && (
          <div
            className={styles.winnerAnnouncement}
            aria-live="assertive"
            aria-atomic="true"
          >
            <span className={styles.winnerText}>
              Congratulations! Winner is{' '}
              {winner.trim() ? (
                <span className={styles.winnerName}>{winner}</span>
              ) : (
                'no one'
              )}
            </span>
          </div>
        )}
      </div>

      {winner !== null && <Confetti isShowing={true} />}

      <Controls
        names={names}
        onNamesChange={handleNamesChange}
        onSpin={handleSpin}
        onCancelSpin={handleCancelSpin}
        isSpinning={isSpinning}
        spinMessage={spinMessage}
      />
    </div>
  );
};
