// SPDX-License-Identifier: Apache-2.0

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Controls } from './Controls';

describe('Controls', () => {
  describe('User can add names', () => {
    it('renders textarea with correct label', () => {
      render(
        <Controls
          names={[]}
          onNamesChange={() => {}}
          isSpinning={false}
          spinMessage="Spin"
        />,
      );

      const textarea = screen.getByRole('textbox', { name: /enter names/i });
      expect(textarea).toBeInTheDocument();
    });

    it('names appear in textarea when provided', () => {
      const names = ['Alice', 'Bob', 'Charlie'];
      render(
        <Controls
          names={names}
          onNamesChange={() => {}}
          isSpinning={false}
          spinMessage="Spin"
        />,
      );

      const textarea = screen.getByRole('textbox');
      expect(textarea).toHaveValue('Alice\nBob\nCharlie');
    });

    it('calls onNamesChange when user types in textarea', async () => {
      const user = userEvent.setup();
      const onNamesChange = vi.fn();
      render(
        <Controls
          names={[]}
          onNamesChange={onNamesChange}
          isSpinning={false}
          spinMessage="Spin"
        />,
      );

      const textarea = screen.getByRole('textbox');
      await user.type(textarea, 'Alice\nBob');

      expect(onNamesChange).toHaveBeenCalled();
    });
  });

  describe('Spin button', () => {
    it('renders spin button', () => {
      render(
        <Controls
          names={['Alice']}
          onNamesChange={() => {}}
          onSpin={() => {}}
          isSpinning={false}
          spinMessage="Spin"
        />,
      );

      const spinButton = screen.getByRole('button', { name: /spin/i });
      expect(spinButton).toBeInTheDocument();
    });

    it('calls onSpin when clicked', async () => {
      const user = userEvent.setup();
      const onSpin = vi.fn();
      render(
        <Controls
          names={['Alice']}
          onNamesChange={() => {}}
          onSpin={onSpin}
          isSpinning={false}
          spinMessage="Spin"
        />,
      );

      const spinButton = screen.getByRole('button', { name: /spin/i });
      await user.click(spinButton);

      expect(onSpin).toHaveBeenCalled();
    });

    it('shows cancel button while spinning', () => {
      render(
        <Controls
          names={['Alice']}
          onNamesChange={() => {}}
          onSpin={() => {}}
          onCancelSpin={() => {}}
          isSpinning={true}
          spinMessage="Spin"
        />,
      );

      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      expect(cancelButton).toBeInTheDocument();
    });

    it('is disabled with empty names', () => {
      render(
        <Controls
          names={[]}
          onNamesChange={() => {}}
          onSpin={() => {}}
          isSpinning={false}
          spinMessage="Spin"
        />,
      );

      const spinButton = screen.getByRole('button', { name: /spin/i });
      expect(spinButton).toBeDisabled();
    });
  });

  describe('Textarea locking during spin', () => {
    it('textarea is disabled during spin', () => {
      render(
        <Controls
          names={['Alice']}
          onNamesChange={() => {}}
          isSpinning={true}
          spinMessage="Spin"
        />,
      );

      const textarea = screen.getByRole('textbox');
      expect(textarea).toBeDisabled();
    });

    it('textarea is enabled when not spinning', () => {
      render(
        <Controls
          names={['Alice']}
          onNamesChange={() => {}}
          isSpinning={false}
          spinMessage="Spin"
        />,
      );

      const textarea = screen.getByRole('textbox');
      expect(textarea).not.toBeDisabled();
    });
  });
});
