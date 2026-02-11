// SPDX-License-Identifier: Apache-2.0

import type { ChangeEvent, KeyboardEvent } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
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
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isToastExiting, setIsToastExiting] = useState(false);
  const [isTextareaFocused, setIsTextareaFocused] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  const showToast = useCallback((message: string) => {
    if (timerRef.current !== undefined) {
      clearTimeout(timerRef.current);
    }
    setIsToastExiting(false);
    setToastMessage(message);
    timerRef.current = window.setTimeout(() => {
      setIsToastExiting(true);
      setTimeout(() => {
        setToastMessage(null);
        setIsToastExiting(false);
      }, 200);
    }, 4000);
  }, []);

  const handleInputChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    const newNames = text.split('\n');
    onNamesChange(newNames);
  };

  const handleSort = useCallback(() => {
    const sorted = [...names].sort();
    const result = sortDirection === 'desc' ? sorted.reverse() : sorted;
    setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    onNamesChange(result);
    showToast(`Sorted ${sortDirection === 'asc' ? 'ascending' : 'descending'}`);
  }, [names, sortDirection, onNamesChange, showToast]);

  const handleRandomize = useCallback(() => {
    const shuffled = [...names]
      .map((value) => ({ value, sort: Math.random() }))
      .sort((a, b) => a.sort - b.sort)
      .map(({ value }) => value);
    onNamesChange(shuffled);
    showToast('Order randomized');
  }, [names, onNamesChange, showToast]);

  const handleTextareaKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        if (onSpin && !isSpinning && names.length > 0) {
          onSpin();
        }
      }
    },
    [onSpin, isSpinning, names],
  );

  const handleGlobalKeyDown = useCallback(
    (e: globalThis.KeyboardEvent) => {
      if (
        e.key === 'Enter' &&
        !isTextareaFocused &&
        !isSpinning &&
        names.length > 0
      ) {
        e.preventDefault();
        if (onSpin) {
          onSpin();
        }
      }
    },
    [isTextareaFocused, isSpinning, names, onSpin],
  );

  useEffect(() => {
    if (onSpin) {
      window.addEventListener('keydown', handleGlobalKeyDown);
      return () => {
        window.removeEventListener('keydown', handleGlobalKeyDown);
      };
    }
    return undefined;
  }, [handleGlobalKeyDown, onSpin]);

  const hasNames = names.length > 0;

  return (
    <div className={'controls'}>
      {toastMessage && (
        <output
          className={`controls__toast ${isToastExiting ? 'controls__toast--exiting' : ''}`}
          aria-live="polite"
        >
          {toastMessage}
        </output>
      )}
      <div className={'controls__label-row'}>
        <label
          htmlFor="names-input"
          id="names-label"
          className={'controls__label'}
        >
          Enter names (one per line)
        </label>
        <div className={'controls__label-buttons'}>
          <button
            type="button"
            onClick={handleSort}
            disabled={isSpinning}
            className={'button button--icon'}
            aria-label={`Sort names ${sortDirection === 'asc' ? 'ascending' : 'descending'}`}
            title={`Sort names ${sortDirection === 'asc' ? 'ascending' : 'descending'}`}
          >
            {sortDirection === 'asc' ? '↑' : '↓'}
          </button>
          <button
            type="button"
            onClick={handleRandomize}
            disabled={isSpinning}
            className={'button button--icon'}
            aria-label="Randomize names"
            title="Randomize names"
          >
            🎲
          </button>
        </div>
      </div>
      <textarea
        id="names-input"
        aria-labelledby="names-label"
        value={names.join('\n')}
        onChange={handleInputChange}
        onKeyDown={handleTextareaKeyDown}
        onFocus={() => setIsTextareaFocused(true)}
        onBlur={() => setIsTextareaFocused(false)}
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
