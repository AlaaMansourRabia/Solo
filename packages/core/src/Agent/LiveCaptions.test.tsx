import {describe, it, expect} from 'vitest';
import {render, screen} from '@testing-library/react';
import {LiveCaptions, type LiveCaptionSegment} from './LiveCaptions';

const segments: LiveCaptionSegment[] = [
  {key: '1', speaker: 'user', text: 'Find me two seats'},
  {key: '2', speaker: 'assistant', text: 'Which day works?'},
  {key: '3', speaker: 'user', text: 'Friday'},
  {key: '4', speaker: 'assistant', text: 'I found three pairs', isFinal: false},
];

describe('LiveCaptions', () => {
  it('is a polite log with a default name', () => {
    render(<LiveCaptions segments={segments} />);
    const log = screen.getByRole('log', {name: 'Live captions'});
    expect(log).toHaveAttribute('aria-live', 'polite');
  });

  it('shows only the latest maxSegments lines', () => {
    render(<LiveCaptions segments={segments} maxSegments={2} />);
    expect(screen.queryByText('Find me two seats')).toBeNull();
    expect(screen.getByText('Friday')).toBeInTheDocument();
    expect(screen.getByText('I found three pairs')).toBeInTheDocument();
  });

  it('labels speakers with defaults and overrides', () => {
    render(<LiveCaptions segments={segments.slice(0, 2)} assistantLabel="Harbour Assistant" />);
    expect(screen.getByText('You')).toBeInTheDocument();
    expect(screen.getByText('Harbour Assistant')).toBeInTheDocument();
  });

  it('marks interim lines and sets dir and lang on the text', () => {
    const {container} = render(
      <LiveCaptions segments={[{key: 'a', speaker: 'user', text: 'احجز مقعدين near the aisle', lang: 'ar', isFinal: false}]} />,
    );
    const line = container.querySelector('[data-final]') as HTMLElement;
    expect(line).toHaveAttribute('data-final', 'false');
    const text = screen.getByText('احجز مقعدين near the aisle');
    expect(text).toHaveAttribute('dir', 'auto');
    expect(text).toHaveAttribute('lang', 'ar');
  });
});
