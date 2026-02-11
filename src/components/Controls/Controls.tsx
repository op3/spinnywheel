// SPDX-License-Identifier: Apache-2.0

import type { ChangeEvent } from 'react';
import './Controls.less';

export interface ControlsProps {
  names: string[];
  onNamesChange: (names: string[]) => void;
  onSpin?: () => void;
  onCancelSpin?: () => void;
  isSpinning?: boolean;
  spinMessage: string;
}

export const Controls = ({
  names,
  onNamesChange,
  onSpin,
  onCancelSpin,
  isSpinning = false,
  spinMessage,
}: ControlsProps) => {
  const handleInputChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    const newNames = text.split('\n');
    onNamesChange(newNames);
  };

  const hasNames = names.length > 0;

  return (
    <div className={'controls'}>
      <label
        htmlFor="names-input"
        id="names-label"
        className={'controls__label'}
      >
        Enter names (one per line)
      </label>
      <textarea
        id="names-input"
        aria-labelledby="names-label"
        value={names.join('\n')}
        onChange={handleInputChange}
        disabled={isSpinning}
        className={'controls__textarea'}
      />

      <div className={'controls__buttons'}>
        {isSpinning
          ? onCancelSpin && (
              <button
                type="button"
                onClick={onCancelSpin}
                className={'button button--cancel'}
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
                className={'button button--spin'}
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
};
