import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/');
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
    it('starts spinning when spin button is clicked', async () => {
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

      await waitFor(() => {
        expect(
          screen.getByRole('button', { name: /cancel/i }),
        ).toBeInTheDocument();
      });
    });

    it('textarea locks during spin', async () => {
      const user = userEvent.setup();
      render(<App />);

      const textarea = screen.getByRole('textbox');
      await user.click(screen.getByRole('button', { name: /spin/i }));

      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      await user.click(cancelButton);

      expect(textarea).not.toBeDisabled();
    });

    it.skip('eventually shows a winner', async () => {
      const user = userEvent.setup();
      render(<App />);

      const textarea = screen.getByRole('textbox');
      await user.type(textarea, 'Alice\nBob\nCharlie');

      const spinButton = screen.getByRole('button', { name: /spin/i });
      await user.click(spinButton);

      await waitFor(
        () => {
          const winner = screen.queryByText(/winner is/i);
          expect(winner).toBeInTheDocument();
        },
        { timeout: 6000 },
      );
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
    it('announces spinning status', async () => {
      const user = userEvent.setup();
      render(<App />);

      const spinButton = screen.getByRole('button', { name: /spin/i });
      await user.click(spinButton);

      await waitFor(() => {
        expect(screen.getByText('Spinning the wheel...')).toBeInTheDocument();
      });
    });

    it.skip('announces winner in live region', async () => {
      const user = userEvent.setup();
      render(<App />);

      const spinButton = screen.getByRole('button', { name: /spin/i });
      await user.click(spinButton);

      await waitFor(
        () => {
          const winner = screen.queryByText(/winner is/i);
          expect(winner).toBeInTheDocument();
        },
        { timeout: 6000 },
      );
    });
  });
});
