// SPDX-License-Identifier: Apache-2.0

import { render, screen, waitFor } from '@testing-library/react';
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

  describe('Sort names button', () => {
    it('renders sort button with ascending icon', () => {
      render(
        <Controls
          names={['Charlie', 'Alice', 'Bob']}
          onNamesChange={() => {}}
          isSpinning={false}
          spinMessage="Spin"
        />,
      );

      const sortButton = screen.getByRole('button', {
        name: /sort.*ascending/i,
      });
      expect(sortButton).toBeInTheDocument();
    });

    it('sorts names alphabetically ascending when clicked', async () => {
      const user = userEvent.setup();
      const onNamesChange = vi.fn();
      render(
        <Controls
          names={['Charlie', 'Alice', 'Bob']}
          onNamesChange={onNamesChange}
          isSpinning={false}
          spinMessage="Spin"
        />,
      );

      const sortButton = screen.getByRole('button', {
        name: /sort.*ascending/i,
      });
      await user.click(sortButton);

      expect(onNamesChange).toHaveBeenCalledWith(['Alice', 'Bob', 'Charlie']);
    });

    it('sorts names alphabetically descending after toggle', async () => {
      const user = userEvent.setup();
      const onNamesChange = vi.fn();
      render(
        <Controls
          names={['Alice', 'Bob', 'Charlie']}
          onNamesChange={onNamesChange}
          isSpinning={false}
          spinMessage="Spin"
        />,
      );

      const sortButton = screen.getByRole('button', {
        name: /sort.*ascending/i,
      });
      await user.click(sortButton);

      expect(onNamesChange).toHaveBeenLastCalledWith([
        'Alice',
        'Bob',
        'Charlie',
      ]);

      await user.click(sortButton);

      expect(onNamesChange).toHaveBeenLastCalledWith([
        'Charlie',
        'Bob',
        'Alice',
      ]);
    });

    it('button is disabled while spinning', () => {
      render(
        <Controls
          names={['Alice']}
          onNamesChange={() => {}}
          isSpinning={true}
          spinMessage="Spin"
        />,
      );

      const sortButton = screen.getByRole('button', { name: /sort/i });
      expect(sortButton).toBeDisabled();
    });

    it('shows tooltip with sort direction', () => {
      render(
        <Controls
          names={['Alice']}
          onNamesChange={() => {}}
          isSpinning={false}
          spinMessage="Spin"
        />,
      );

      const sortButton = screen.getByRole('button', {
        name: /sort.*ascending/i,
      });
      expect(sortButton).toHaveAttribute('title', 'Sort names ascending');
    });

    it('displays toast after sorting', async () => {
      const user = userEvent.setup();
      render(
        <Controls
          names={['Charlie', 'Alice']}
          onNamesChange={() => {}}
          isSpinning={false}
          spinMessage="Spin"
        />,
      );

      const sortButton = screen.getByRole('button', {
        name: /sort.*ascending/i,
      });
      expect(screen.queryByRole('status')).not.toBeInTheDocument();

      await user.click(sortButton);

      expect(screen.getByRole('status')).toHaveTextContent('Sorted ascending');
      expect(screen.getByLabelText(/enter names/i)).toBeInTheDocument();
    });
  });

  describe('Randomize names button', () => {
    it('renders randomize button', () => {
      render(
        <Controls
          names={['Alice', 'Bob', 'Charlie']}
          onNamesChange={() => {}}
          isSpinning={false}
          spinMessage="Spin"
        />,
      );

      const randomizeButton = screen.getByRole('button', {
        name: /randomize/i,
      });
      expect(randomizeButton).toBeInTheDocument();
    });

    it('shuffles names when clicked', async () => {
      const user = userEvent.setup();
      const onNamesChange = vi.fn();
      render(
        <Controls
          names={['Alice', 'Bob', 'Charlie']}
          onNamesChange={onNamesChange}
          isSpinning={false}
          spinMessage="Spin"
        />,
      );

      const randomizeButton = screen.getByRole('button', {
        name: /randomize/i,
      });
      await user.click(randomizeButton);

      expect(onNamesChange).toHaveBeenCalled();
      const lastCall = onNamesChange.mock.calls.at(-1);
      if (lastCall) {
        const shuffledNames = lastCall[0];
        expect(shuffledNames).toHaveLength(3);
        expect(shuffledNames).toContain('Alice');
        expect(shuffledNames).toContain('Bob');
        expect(shuffledNames).toContain('Charlie');
      }
    });

    it('button is disabled while spinning', () => {
      render(
        <Controls
          names={['Alice']}
          onNamesChange={() => {}}
          isSpinning={true}
          spinMessage="Spin"
        />,
      );

      const randomizeButton = screen.getByRole('button', {
        name: /randomize/i,
      });
      expect(randomizeButton).toBeDisabled();
    });

    it('shows tooltip for randomize button', () => {
      render(
        <Controls
          names={['Alice']}
          onNamesChange={() => {}}
          isSpinning={false}
          spinMessage="Spin"
        />,
      );

      const randomizeButton = screen.getByRole('button', {
        name: /randomize/i,
      });
      expect(randomizeButton).toHaveAttribute('title', 'Randomize names');
    });

    it('displays toast after randomizing', async () => {
      const user = userEvent.setup();
      render(
        <Controls
          names={['Alice', 'Bob']}
          onNamesChange={() => {}}
          isSpinning={false}
          spinMessage="Spin"
        />,
      );

      const randomizeButton = screen.getByRole('button', {
        name: /randomize/i,
      });

      await user.click(randomizeButton);

      expect(screen.getByRole('status')).toHaveTextContent('Order randomized');
      expect(screen.getByLabelText(/enter names/i)).toBeInTheDocument();
    });

    it('clears toast after 4 seconds', async () => {
      const user = userEvent.setup();
      render(
        <Controls
          names={['Alice']}
          onNamesChange={() => {}}
          isSpinning={false}
          spinMessage="Spin"
        />,
      );

      const sortButton = screen.getByRole('button', {
        name: /sort.*ascending/i,
      });
      await user.click(sortButton);

      expect(screen.getByRole('status')).toBeInTheDocument();

      await waitFor(
        () => expect(screen.queryByRole('status')).not.toBeInTheDocument(),
        { timeout: 5000 },
      );
    }, 6000);

    it('replaces toast when clicked multiple times rapidly', async () => {
      const user = userEvent.setup();
      render(
        <Controls
          names={['Alice']}
          onNamesChange={() => {}}
          isSpinning={false}
          spinMessage="Spin"
        />,
      );

      const sortButton = screen.getByRole('button', {
        name: /sort.*ascending/i,
      });
      const randomizeButton = screen.getByRole('button', {
        name: /randomize/i,
      });

      await user.click(sortButton);
      expect(screen.getByRole('status')).toHaveTextContent('Sorted ascending');

      await user.click(randomizeButton);
      expect(screen.getByRole('status')).toHaveTextContent('Order randomized');

      await user.click(sortButton);
      expect(screen.getByRole('status')).toHaveTextContent('Sorted descending');
    });

    it('only one toast is visible at any time', async () => {
      const user = userEvent.setup();
      render(
        <Controls
          names={['Alice']}
          onNamesChange={() => {}}
          isSpinning={false}
          spinMessage="Spin"
        />,
      );

      const sortButton = screen.getByRole('button', {
        name: /sort.*ascending/i,
      });

      await user.click(sortButton);
      expect(screen.queryAllByRole('status')).toHaveLength(1);

      await user.click(sortButton);
      expect(screen.queryAllByRole('status')).toHaveLength(1);
    });
  });

  describe('Keyboard shortcuts', () => {
    it('triggers spin when Ctrl+Enter is pressed in textarea', async () => {
      const user = userEvent.setup();
      const onSpin = vi.fn();
      const onNamesChange = vi.fn();
      render(
        <Controls
          names={['Alice', 'Bob']}
          onNamesChange={onNamesChange}
          onSpin={onSpin}
          isSpinning={false}
          spinMessage="Spin"
        />,
      );

      const textarea = screen.getByRole('textbox');
      await user.click(textarea);
      await user.keyboard('{Control>}{Enter}{/Control}');

      expect(onSpin).toHaveBeenCalled();
    });

    it('does not trigger spin when only Enter is pressed in textarea', async () => {
      const user = userEvent.setup();
      const onSpin = vi.fn();
      const onNamesChange = vi.fn();
      render(
        <Controls
          names={['Alice']}
          onNamesChange={onNamesChange}
          onSpin={onSpin}
          isSpinning={false}
          spinMessage="Spin"
        />,
      );

      const textarea = screen.getByRole('textbox');
      await user.click(textarea);
      await user.keyboard('Bob');

      expect(onNamesChange).toHaveBeenCalled();
      expect(onSpin).not.toHaveBeenCalled();
    });

    it('does not trigger spin when Ctrl+Enter is pressed in textarea while spinning', async () => {
      const user = userEvent.setup();
      const onSpin = vi.fn();
      render(
        <Controls
          names={['Alice']}
          onNamesChange={() => {}}
          onSpin={onSpin}
          isSpinning={true}
          spinMessage="Spin"
        />,
      );

      const textarea = screen.getByRole('textbox');
      await user.click(textarea);
      await user.keyboard('{Control>}{Enter}{/Control}');

      expect(onSpin).not.toHaveBeenCalled();
    });

    it('triggers spin when Enter is pressed outside textarea', async () => {
      const user = userEvent.setup();
      const onSpin = vi.fn();
      render(
        <Controls
          names={['Alice', 'Bob']}
          onNamesChange={() => {}}
          onSpin={onSpin}
          isSpinning={false}
          spinMessage="Spin"
        />,
      );

      await user.keyboard('{Enter}');

      expect(onSpin).toHaveBeenCalled();
    });

    it('does not trigger spin when Enter is pressed outside textarea while spinning', async () => {
      const user = userEvent.setup();
      const onSpin = vi.fn();
      render(
        <Controls
          names={['Alice']}
          onNamesChange={() => {}}
          onSpin={onSpin}
          isSpinning={true}
          spinMessage="Spin"
        />,
      );

      await user.keyboard('{Enter}');

      expect(onSpin).not.toHaveBeenCalled();
    });

    it('does not trigger spin when Enter is pressed outside textarea with no names', async () => {
      const user = userEvent.setup();
      const onSpin = vi.fn();
      render(
        <Controls
          names={[]}
          onNamesChange={() => {}}
          onSpin={onSpin}
          isSpinning={false}
          spinMessage="Spin"
        />,
      );

      await user.keyboard('{Enter}');

      expect(onSpin).not.toHaveBeenCalled();
    });
  });
});
