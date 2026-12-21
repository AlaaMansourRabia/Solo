import {describe, it, expect} from 'vitest';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {Confidence} from './Confidence';

function filledBars(container: HTMLElement) {
  const bars = container.querySelector('[data-confidence-bars]')!;
  return [...bars.children].filter(b => b.className.includes('bg-(--_confidence-ink)')).length;
}

describe('Confidence', () => {
  it('shows the translated level by default', () => {
    render(<Confidence level="low" />);
    expect(screen.getByText('Low confidence')).toBeInTheDocument();
  });

  it('fills three, two or one bars so the level is not colour only', () => {
    for (const [level, n] of [['high', 3], ['medium', 2], ['low', 1]] as const) {
      const {container, unmount} = render(<Confidence level={level} />);
      expect(filledBars(container)).toBe(n);
      unmount();
    }
  });

  it('shows the value as a percentage', () => {
    render(<Confidence level="high" value={0.94} />);
    expect(screen.getByText('94%')).toBeInTheDocument();
  });

  it('clamps the value between 0 and 1', () => {
    render(<Confidence level="high" value={1.4} />);
    expect(screen.getByText('100%')).toBeInTheDocument();
  });

  it('uses a custom label', () => {
    render(<Confidence level="medium" label="Probably a match" />);
    expect(screen.getByText('Probably a match')).toBeInTheDocument();
  });

  it('has no Why button without a reason', () => {
    render(<Confidence level="low" />);
    expect(screen.queryByRole('button', {name: 'Why?'})).toBeNull();
  });

  it('opens the reason from the Why button', async () => {
    const user = userEvent.setup();
    render(<Confidence level="low" reason="Only one blurry photo." />);
    await user.click(screen.getByRole('button', {name: 'Why?'}));
    expect(await screen.findByText('Only one blurry photo.')).toBeInTheDocument();
  });

  it('emits theming attributes', () => {
    const {container} = render(<Confidence level="medium" variant="badge" className="extra" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).toContain('solo-confidence');
    expect(root.className).toContain('extra');
    expect(root).toHaveAttribute('data-level', 'medium');
    expect(root).toHaveAttribute('data-variant', 'badge');
  });
});
