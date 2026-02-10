import type { ChangeEvent } from 'react';
import styles from './Controls.module.less';

export interface ControlsProps {
  names: string[];
  onNamesChange: (names: string[]) => void;
  onSpin?: () => void;
  onCancelSpin?: () => void;
  isSpinning?: boolean;
  spinMessage: string;
}

export function Controls({
  names,
  onNamesChange,
  onSpin,
  onCancelSpin,
  isSpinning = false,
  spinMessage,
}: ControlsProps) {
  const handleInputChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    const newNames = text.split('\n');
    onNamesChange(newNames);
  };

  const hasNames = names.some((name) => name.trim() !== '');

  return (
    <div className={styles.controls}>
      <label htmlFor="names-input" id="names-label" className={styles.label}>
        Enter names (one per line)
      </label>
      <textarea
        id="names-input"
        aria-labelledby="names-label"
        value={names.join('\n')}
        onChange={handleInputChange}
        disabled={isSpinning}
        className={styles.textarea}
      />

      <div className={styles.buttons}>
        {isSpinning
          ? onCancelSpin && (
              <button
                type="button"
                onClick={onCancelSpin}
                className={styles.cancelButton}
                aria-label="Cancel spinning"
              >
                Cancel spinning…
              </button>
            )
          : onSpin && (
              <button
                type="button"
                onClick={onSpin}
                disabled={!hasNames}
                className={styles.spinButton}
                aria-label={
                  hasNames ? `${spinMessage} the wheel` : 'Add names to spin'
                }
              >
                {spinMessage}
              </button>
            )}
      </div>
    </div>
  );
}
