import type {Meta, StoryObj} from '@storybook/react';
import {useEffect, useState} from 'react';
import {LiveCaptions, type LiveCaptionSegment} from '@solo/core/Agent';

const CONVERSATION: LiveCaptionSegment[] = [
  {key: '1', speaker: 'user', text: 'Find me two seats together for Friday'},
  {key: '2', speaker: 'assistant', text: 'I found three pairs in the lower tier.'},
  {key: '3', speaker: 'user', text: 'Which one has the best view?'},
  {key: '4', speaker: 'assistant', text: 'Row F, seats 12 and 13, right in front of the stage.', isFinal: false},
];

const meta: Meta<typeof LiveCaptions> = {
  title: 'Agent/LiveCaptions',
  component: LiveCaptions,
  tags: ['autodocs'],
  parameters: {layout: 'centered'},
  decorators: [
    Story => (
      <div style={{width: 460}}>
        <Story />
      </div>
    ),
  ],
  args: {segments: CONVERSATION, maxSegments: 3, size: 'md'},
  argTypes: {size: {control: 'inline-radio', options: ['md', 'lg']}},
};

export default meta;
type Story = StoryObj<typeof LiveCaptions>;

/** The latest three lines; older ones fade, the interim line has a caret. */
export const Playground: Story = {};

/** Large text for a full-screen voice view. */
export const Large: Story = {args: {size: 'lg', maxSegments: 2}};

/** Arabic, English and lines that mix both each find their own direction. */
export const ArabicAndEnglish: Story = {
  args: {
    segments: [
      {key: '1', speaker: 'user', text: 'احجز مقعدين near the aisle', lang: 'ar'},
      {key: '2', speaker: 'assistant', text: 'وجدت مقعدين في الصف F بجانب الممر، 640 ريالًا.', lang: 'ar'},
      {key: '3', speaker: 'user', text: 'Perfect, book them', lang: 'en'},
    ],
  },
};

/** Custom speaker names, for example a named assistant. */
export const SpeakerNames: Story = {
  args: {
    userLabel: 'Sara',
    assistantLabel: 'Bus Assistant',
    segments: [
      {key: '1', speaker: 'user', text: 'Where is the bus right now?'},
      {key: '2', speaker: 'assistant', text: 'Bus 14 is two stops away, about six minutes from your gate.'},
    ],
  },
};

const WORDS = 'Row F is closest to the stage and both seats are on the aisle'.split(' ');

/** Words stream in and the line updates in place under the same key. */
export const Streaming: Story = {
  render: function Streaming() {
    const [n, setN] = useState(1);
    useEffect(() => {
      const id = setInterval(() => setN(v => (v >= WORDS.length + 4 ? 1 : v + 1)), 220);
      return () => clearInterval(id);
    }, []);
    const shown = Math.min(n, WORDS.length);
    return (
      <LiveCaptions
        segments={[
          {key: 'u', speaker: 'user', text: 'Which pair do you recommend?'},
          {key: 'a', speaker: 'assistant', text: WORDS.slice(0, shown).join(' '), isFinal: shown >= WORDS.length},
        ]}
      />
    );
  },
};
