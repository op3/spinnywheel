import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

const mockAnimationHelpers = () => {
  let frameCount = 0;
  let fakeTime = 0;
  let storedCallbacks: Array<(ts: number) => void> = [];

  vi.spyOn(performance, 'now').mockImplementation(() => fakeTime);
  const rafMock = vi
    .spyOn(window, 'requestAnimationFrame')
    .mockImplementation((cb: (ts: number) => void) => {
      storedCallbacks.push(cb);
      frameCount++;
      return frameCount as unknown as number;
    });

  vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {
    return;
  });

  return {
    advanceTime: (ms: number, maxFrames = 100) => {
      const targetTime = fakeTime + ms;
      let framesProcessed = 0;
      while (
        fakeTime < targetTime &&
        storedCallbacks.length > 0 &&
        framesProcessed < maxFrames
      ) {
        const remainingTime = targetTime - fakeTime;
        const remainingFrames = maxFrames - framesProcessed;
        const timeStep = Math.max(
          64,
          Math.ceil(remainingTime / remainingFrames),
        );
        fakeTime += timeStep;
        framesProcessed++;
        act(() => {
          const callbacks = [...storedCallbacks];
          storedCallbacks = [];
          for (const cb of callbacks) {
            cb(fakeTime);
          }
        });
      }
      if (fakeTime < targetTime) fakeTime = targetTime;
    },
    reset: () => {
      rafMock.mockClear();
      storedCallbacks = [];
    },
  };
};

describe('App', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '');
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  describe('User can add names', () => {
    it('renders with sample names initially', () => {
      render(<App />);

      const textarea = screen.getByRole('textbox', { name: /enter names/i });
      expect(textarea).toHaveValue('Alice\nBob\nCharlie\nDiana\nEve');
    });

    it('names from URL are loaded on mount', () => {
      const names = ['Alice', 'Bob', 'Charlie'];
      const encoded = btoa(JSON.stringify(names));
      window.history.replaceState({}, '', `#names=${encoded}`);

      render(<App />);

      const textarea = screen.getByRole('textbox', { name: /enter names/i });
      expect(textarea).toHaveValue('Alice\nBob\nCharlie');
    });
  });

  describe('Spinning behavior', () => {
    it.skip('starts spinning when spin button is clicked', async () => {
      const user = userEvent.setup();
      render(<App />);

      const spinButton = screen.getByRole('button', { name: /spin/i });
      await user.click(spinButton);

      expect(screen.getByText('Spinning the wheel...')).toBeInTheDocument();
    });

    it('button shows cancel option during spin', async () => {
      const user = userEvent.setup();
      render(<App />);

      const spinButton = screen.getByRole('button', { name: /spin/i });
      await user.click(spinButton);

      expect(
        screen.getByRole('button', { name: /cancel/i }),
      ).toBeInTheDocument();
    });

    it('textarea locks during spin', async () => {
      const user = userEvent.setup();
      render(<App />);

      const textarea = screen.getByRole('textbox');
      await user.click(screen.getByRole('button', { name: /spin/i }));

      expect(textarea).toBeDisabled();

      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      await user.click(cancelButton);

      expect(textarea).not.toBeDisabled();
    });

    it('completes spinning animation and shows a winner', async () => {
      const user = userEvent.setup();
      const { advanceTime } = mockAnimationHelpers();

      render(<App />);

      const spinButton = screen.getByRole('button', { name: /spin/i });
      await user.click(spinButton);

      advanceTime(20000);

      expect(screen.getByText(/Winner is/i)).toBeInTheDocument();
    });
  });

  describe('URL sharing', () => {
    it('updates URL when names change', async () => {
      const user = userEvent.setup();
      render(<App />);

      const textarea = screen.getByRole('textbox');
      await user.type(textarea, '\nFrank');

      expect(window.location.hash).toContain('#names=');
    });
  });

  describe('Accessibility', () => {
    it.skip('announces spinning status', async () => {
      const user = userEvent.setup();
      render(<App />);

      const spinButton = screen.getByRole('button', { name: /spin/i });
      await user.click(spinButton);

      expect(screen.getByText('Spinning the wheel...')).toBeInTheDocument();
    });

    it('announces winner in live region after spin completes', async () => {
      const user = userEvent.setup();
      const { advanceTime } = mockAnimationHelpers();

      render(<App />);

      const spinButton = screen.getByRole('button', { name: /spin/i });
      await user.click(spinButton);

      advanceTime(20000);

      const winnerText = screen.getByText((_content, element) => {
        const hasText = (text: string) =>
          text.includes('Congratulations!') && text.includes('Winner is');
        const elementHasText = hasText(element?.textContent ?? '');
        return (
          elementHasText && element?.getAttribute('aria-live') === 'assertive'
        );
      });
      expect(winnerText).toBeInTheDocument();
    });
  });

  describe('Empty name winner handling', () => {
    it('displays "congratulations! winner is no one" when empty name wins', async () => {
      const user = userEvent.setup();
      const { advanceTime, reset } = mockAnimationHelpers();

      render(<App />);

      const textarea = screen.getByRole('textbox', { name: /enter names/i });
      await user.clear(textarea);
      await user.type(textarea, '\n\n\n\n\n\n\n');

      reset();

      const spinButton = screen.getByRole('button', { name: /spin/i });
      await user.click(spinButton);

      advanceTime(20000);

      const winnerText = screen.getByText('Congratulations! Winner is no one');
      expect(winnerText).toBeInTheDocument();
    });
  });

  describe('Button text consistency', () => {
    it('keeps same button message when typing after multiple spins', async () => {
      const user = userEvent.setup();
      const { advanceTime } = mockAnimationHelpers();

      render(<App />);

      const spinButton = screen.getByRole('button', { name: /spin/i });
      const textarea = screen.getByRole('textbox', { name: /enter names/i });

      await user.click(spinButton);
      advanceTime(20000);

      await user.click(spinButton);
      advanceTime(20000);

      const buttonTextAfterSecondSpin = spinButton.textContent;

      await user.type(textarea, 'TestName');

      expect(spinButton.textContent).toBe(buttonTextAfterSecondSpin);
    });
  });
});
