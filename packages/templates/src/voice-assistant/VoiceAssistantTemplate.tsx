'use client';

/**
 * Voice Assistant — book concert seats by talking.
 *
 * A calm full-height stage with the VoiceSession orb and LiveCaptions. As
 * the scripted conversation (useVoiceSession + createScriptedVoiceAdapter)
 * moves on, cards slide in on the end side: three seat options with a view
 * Confidence, the agent's plan, and an AgentApproval to pay while the seats
 * are held. Allow books the tickets; Deny (or letting the hold run out)
 * releases them. Everything is scripted: no microphone, network or API key.
 *
 * Each conversation phase gets its own scripted adapter; the template keeps
 * its own transcript (from the hook's onSegment) so captions survive the
 * switch between phases and the typed fallback can add lines too.
 */

import {useCallback, useEffect, useMemo, useRef, useState, type CSSProperties} from 'react';

import {
  AgentApproval,
  AgentPlan,
  AgentStatus,
  Confidence,
  LiveCaptions,
  VoiceSession,
  VoiceSessionControl,
  createScriptedVoiceAdapter,
  useVoiceSession,
  type AgentApprovalStatus,
  type AgentPlanStepItem,
  type AgentPlanStepStatus,
  type AgentStatusValue,
  type ConfidenceLevel,
  type LiveCaptionSegment,
  type VoiceScriptTurn,
  type VoiceSessionAdapter,
  type VoiceSessionState,
} from '@solo/core/Agent';
import {Badge} from '@solo/core/Badge';
import {Button} from '@solo/core/Button';
import {Card} from '@solo/core/Card';
import {IconButton} from '@solo/core/IconButton';
import {SegmentedControl, SegmentedControlItem} from '@solo/core/SegmentedControl';
import {SelectableCard} from '@solo/core/SelectableCard';
import {Text} from '@solo/core/Text';
import {TextInput} from '@solo/core/TextInput';
import {useLocale} from '@solo/core/i18n';

import {
  CalendarDays,
  Hand,
  Keyboard,
  MapPin,
  Mic,
  MicOff,
  Music,
  PhoneOff,
  RotateCcw,
  SendHorizontal,
  Ticket,
  Wallet,
} from 'lucide-react';

// =============================================================================
// Mock data
// =============================================================================

type Language = 'en' | 'mixed';
type SeatId = 'F' | 'C' | 'K';

interface SeatOption {
  id: SeatId;
  area: string;
  seats: string;
  price: number;
  view: string;
  confidence: ConfidenceLevel;
  confidenceValue: number;
  confidenceLabel: string;
  confidenceReason: string;
}

const SEATS: SeatOption[] = [
  {
    id: 'F',
    area: 'Front stalls',
    seats: 'Row F, seats 14–15',
    price: 320,
    view: 'Centre view, 12 m from the stage',
    confidence: 'high',
    confidenceValue: 0.92,
    confidenceLabel: 'Great view',
    confidenceReason: 'Centre block, raked floor and no pillars. 9 of 10 people who sat here rated the view excellent.',
  },
  {
    id: 'C',
    area: 'Circle',
    seats: 'Row C, seats 3–4',
    price: 260,
    view: 'Raised, sees the whole stage',
    confidence: 'medium',
    confidenceValue: 0.74,
    confidenceLabel: 'Good view',
    confidenceReason: 'Full view of the stage from above, but the orchestra looks small from this distance.',
  },
  {
    id: 'K',
    area: 'Side stalls',
    seats: 'Row K, seats 30–31',
    price: 180,
    view: 'Close, but the harps block part of the stage',
    confidence: 'low',
    confidenceValue: 0.41,
    confidenceLabel: 'Limited view',
    confidenceReason: 'Seat maps show the harp section between these seats and the conductor. Few reviews for this row.',
  },
];

const seatById = (id: SeatId) => SEATS.find(s => s.id === id) ?? SEATS[0];

/** Every amount the template can show, kept as whole strings for the Arabic dictionary. */
const payTitle = (seat: SeatOption) => `Pay SAR ${seat.price * 2} for 2 seats`;
const payStep = (seat: SeatOption) => `Pay SAR ${seat.price * 2}`;
const priceEach = (seat: SeatOption) => `SAR ${seat.price} each`;
const priceTimesTwo = (seat: SeatOption) => `2 × SAR ${seat.price}`;
const seatLine = (seat: SeatOption) => `${seat.area} · ${seat.seats}`;

// =============================================================================
// Scripts
// =============================================================================

type Phase = 'search' | 'confirm' | 'release' | 'expire' | 'listen';

const SEARCH: Record<Language, VoiceScriptTurn[]> = {
  en: [
    {speaker: 'user', text: 'Find me two seats for The Midnight Orchestra on Friday, close to the stage but not too pricey.'},
    {speaker: 'assistant', text: 'Friday at Harbour Hall has 3 good pairs left. The best view is in the front stalls, row F, at SAR 320 each.', thinkingMs: 1300},
    {speaker: 'user', text: 'Row F sounds great. Book those.'},
    {speaker: 'assistant', text: "I'm holding row F for two minutes. I just need your OK to pay."},
  ],
  mixed: [
    {speaker: 'user', lang: 'ar', text: 'أبغى مقعدين لـ The Midnight Orchestra يوم الجمعة، قريب من المسرح'},
    {speaker: 'assistant', lang: 'ar', text: 'لقيت 3 خيارات في Harbour Hall. أفضل إطلالة في Row F بـ 320 ريال للمقعد.', thinkingMs: 1300},
    {speaker: 'user', lang: 'ar', text: 'تمام، احجز Row F'},
    {speaker: 'assistant', lang: 'ar', text: 'حجزت لك Row F لمدة دقيقتين. أحتاج موافقتك على الدفع.'},
  ],
};

function phaseScript(phase: Phase, language: Language, seat: SeatOption): VoiceScriptTurn[] {
  const row = `row ${seat.id}`;
  const rowAr = `Row ${seat.id}`;
  const en = language === 'en';
  switch (phase) {
    case 'search':
      return SEARCH[language];
    case 'confirm':
      return [
        en
          ? {speaker: 'assistant', text: `Payment went through. Your two tickets for ${row} are in your wallet. Enjoy the show!`, thinkingMs: 1600}
          : {speaker: 'assistant', lang: 'ar', text: `تم الدفع. تذكرتين لـ ${rowAr} صارت في محفظتك. استمتع بالحفل!`, thinkingMs: 1600},
      ];
    case 'release':
      return [
        en
          ? {speaker: 'assistant', text: "No problem, I've released the seats and nothing was charged. Want me to check Saturday instead?"}
          : {speaker: 'assistant', lang: 'ar', text: 'ولا يهمك، ألغيت الحجز وما انخصم شي. تبغى أشوف لك يوم السبت؟'},
      ];
    case 'expire':
      return [
        en
          ? {speaker: 'assistant', text: 'The hold ran out, so I let the seats go. Nothing was charged.'}
          : {speaker: 'assistant', lang: 'ar', text: 'انتهت مدة الحجز فألغيت المقاعد. ما انخصم شي.'},
      ];
    case 'listen':
      return [];
  }
}

// =============================================================================
// Booking stages
// =============================================================================

type Stage = 'idle' | 'options' | 'holding' | 'approval' | 'paying' | 'confirmed' | 'released' | 'expired';

const STAGE_ORDER: Stage[] = ['idle', 'options', 'holding', 'approval', 'paying', 'confirmed'];
const reached = (stage: Stage, target: Stage) =>
  stage === 'released' || stage === 'expired'
    ? STAGE_ORDER.indexOf(target) <= STAGE_ORDER.indexOf('approval')
    : STAGE_ORDER.indexOf(stage) >= STAGE_ORDER.indexOf(target);

function planSteps(stage: Stage, seat: SeatOption): AgentPlanStepItem[] {
  const s = (find: AgentPlanStepStatus, hold: AgentPlanStepStatus, pay: AgentPlanStepStatus, send: AgentPlanStepStatus) => [
    {key: 'find', title: 'Find two seats', description: 'Friday, close to the stage', status: find},
    {key: 'hold', title: 'Hold the seats', description: seatLine(seat), status: hold},
    {key: 'pay', title: payStep(seat), description: 'Visa •••• 4821', status: pay},
    {key: 'send', title: 'Send tickets to your wallet', status: send},
  ];
  switch (stage) {
    case 'holding':
      return s('done', 'running', 'pending', 'pending');
    case 'approval':
      return s('done', 'done', 'waiting', 'pending');
    case 'paying':
      return s('done', 'done', 'running', 'pending');
    case 'confirmed':
      return s('done', 'done', 'done', 'done');
    case 'released':
    case 'expired':
      return s('done', 'done', 'skipped', 'skipped');
    default:
      return s('done', 'pending', 'pending', 'pending');
  }
}

const APPROVAL_STATUS: Partial<Record<Stage, AgentApprovalStatus>> = {
  approval: 'pending',
  paying: 'allowed',
  confirmed: 'allowed',
  released: 'denied',
  expired: 'expired',
};

function agentStatus(stage: Stage, voice: VoiceSessionState, isActive: boolean): {status: AgentStatusValue; label: string} {
  if (stage === 'approval') return {status: 'waiting', label: 'Needs your OK'};
  if (stage === 'paying') return {status: 'working', label: 'Paying'};
  if (stage === 'confirmed') return {status: 'done', label: 'Booked'};
  if (stage === 'released' || stage === 'expired') return {status: 'idle', label: 'Seats released'};
  if (voice === 'thinking') return {status: 'thinking', label: 'Finding seats'};
  if (voice === 'speaking') return {status: 'working', label: 'Answering'};
  if (stage === 'holding') return {status: 'working', label: 'Holding seats'};
  if (isActive) return {status: 'working', label: 'Listening'};
  return {status: 'idle', label: 'Ready'};
}

// =============================================================================
// Styles
// =============================================================================

const root: CSSProperties = {
  height: '100dvh',
  width: '100%',
  containerType: 'inline-size',
  containerName: 'voice',
};

const VOICE_CSS = `
.va-root { display: flex; flex-direction: column; background: var(--color-background-body); color: var(--color-text-primary); overflow: hidden; }
.va-header { display: flex; align-items: center; gap: var(--spacing-3); padding: var(--spacing-3) var(--spacing-5); border-block-end: 1px solid var(--color-border); flex-wrap: wrap; }
.va-brand { display: flex; align-items: center; gap: var(--spacing-3); min-width: 0; flex: 1; }
.va-logo { display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: var(--radius-element); background: var(--color-accent); color: var(--color-on-accent); flex-shrink: 0; }
.va-header-end { display: flex; align-items: center; gap: var(--spacing-3); flex-wrap: wrap; }
.va-body { display: flex; flex: 1; min-height: 0; }
.va-stage { flex: 1; min-width: 0; background: var(--color-background-surface); display: flex; flex-direction: column; align-items: center; justify-content: space-between; gap: var(--spacing-5); padding: var(--spacing-5) var(--spacing-6) var(--spacing-6); overflow: auto; }
.va-event { display: inline-flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: var(--spacing-1) var(--spacing-3); padding: var(--spacing-1) var(--spacing-3); border-radius: var(--radius-full); background: var(--color-background-muted); }
.va-event span { display: inline-flex; align-items: center; gap: var(--spacing-1); }
.va-center { flex: 1; width: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--spacing-5); min-height: 0; }
.va-captions { width: 100%; max-width: 560px; min-height: 112px; text-align: center; }
.va-captions * { text-align: center; }
.va-hint { max-width: 380px; text-align: center; }
.va-dock { display: flex; justify-content: center; align-items: flex-start; gap: var(--spacing-6); }
.va-typing { display: flex; gap: var(--spacing-2); align-items: flex-end; width: 100%; max-width: 560px; }
.va-typing > :first-child { flex: 1; min-width: 0; }
.va-panel { width: 400px; flex-shrink: 0; overflow: auto; border-inline-start: 1px solid var(--color-border); background: var(--color-background-surface); padding: var(--spacing-5); display: flex; flex-direction: column; gap: var(--spacing-5); }
.va-panel-empty { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: var(--spacing-2); color: var(--color-text-secondary); }
.va-section { display: flex; flex-direction: column; gap: var(--spacing-3); }
.va-seat { display: flex; flex-direction: column; gap: var(--spacing-1); }
.va-seat-top { display: flex; align-items: baseline; justify-content: space-between; gap: var(--spacing-3); }
.va-seat-bottom { display: flex; align-items: center; gap: var(--spacing-2); margin-block-start: var(--spacing-1); }
.va-ticket { display: flex; flex-direction: column; gap: var(--spacing-2); }
.va-ticket-row { display: flex; align-items: center; gap: var(--spacing-2); }
.va-reveal { animation: va-reveal var(--duration-slow, 400ms) var(--ease-standard, ease-out) both; }
@keyframes va-reveal { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .va-reveal { animation: none; } }
@container voice (max-width: 900px) {
  .va-body { flex-direction: column; overflow: auto; }
  .va-stage { flex: none; overflow: visible; padding: var(--spacing-4) var(--spacing-4) var(--spacing-5); }
  .va-dock { gap: var(--spacing-4); }
  .va-panel { width: auto; overflow: visible; border-inline-start: none; border-block-start: 1px solid var(--color-border); }
  .va-panel-empty { display: none; }
}
@container voice (max-width: 520px) {
  .va-header { padding: var(--spacing-3); }
  .va-header-end { width: 100%; justify-content: space-between; }
}
`;

// =============================================================================
// Template
// =============================================================================

const segmentIndex = (key: string) => Number(/-(\d+)$/.exec(key)?.[1] ?? -1);

export default function VoiceAssistantTemplate() {
  const locale = useLocale();
  const [language, setLanguage] = useState<Language>(() => (String(locale).startsWith('ar') ? 'mixed' : 'en'));
  const [stage, setStage] = useState<Stage>('idle');
  const [seatId, setSeatId] = useState<SeatId>('F');
  const [captions, setCaptions] = useState<LiveCaptionSegment[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [draft, setDraft] = useState('');
  const [holdEndsAt, setHoldEndsAt] = useState<number | undefined>(undefined);

  const seat = seatById(seatId);
  const phaseRef = useRef<{phase: Phase; run: number}>({phase: 'search', run: 0});
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const pendingStartRef = useRef(false);
  const typedTurnRef = useRef(0);

  const later = useCallback((fn: () => void, ms: number) => {
    timersRef.current.push(setTimeout(fn, ms));
  }, []);
  useEffect(() => () => timersRef.current.forEach(clearTimeout), []);

  // --- Stage changes driven by finished turns (voice or typed) -------------
  const onTurnDone = useCallback(
    (phase: Phase, index: number) => {
      if (phase === 'search') {
        if (index === 1) setStage(s => (s === 'idle' ? 'options' : s));
        if (index === 2) setStage(s => (s === 'idle' || s === 'options' ? 'holding' : s));
        if (index === 3) {
          setStage(s => (s === 'holding' || s === 'options' || s === 'idle' ? 'approval' : s));
          setHoldEndsAt(Date.now() + 2 * 60 * 1000);
        }
      }
      if (phase === 'confirm' && index === 0) setStage('confirmed');
    },
    [],
  );

  const upsert = useCallback((segment: LiveCaptionSegment) => {
    setCaptions(prev => {
      const i = prev.findIndex(s => s.key === segment.key);
      if (i === -1) return [...prev, segment];
      const next = prev.slice();
      next[i] = segment;
      return next;
    });
  }, []);

  // --- Voice ----------------------------------------------------------------
  const [adapter, setAdapter] = useState<VoiceSessionAdapter>(() => createScriptedVoiceAdapter(SEARCH[language]));

  const voice = useVoiceSession({
    adapter,
    onSegment: segment => {
      const {phase, run} = phaseRef.current;
      upsert({...segment, key: `${phase}-${run}-${segment.key}`});
      if (segment.isFinal !== false) onTurnDone(phase, segmentIndex(segment.key));
    },
  });

  // Start a new adapter once React has handed it to the hook.
  useEffect(() => {
    if (pendingStartRef.current) {
      pendingStartRef.current = false;
      voice.start();
    }
  }, [adapter, voice]);

  /** Plays a phase: by voice when the session is on, otherwise as text. */
  const playPhase = useCallback(
    (phase: Phase, forceVoice = false) => {
      const run = phaseRef.current.run + 1;
      phaseRef.current = {phase, run};
      const script = phaseScript(phase, language, seat);
      if (voice.isActive || forceVoice) {
        voice.stop();
        pendingStartRef.current = true;
        setAdapter(createScriptedVoiceAdapter(script));
        return;
      }
      script.forEach((turn, i) => {
        later(() => {
          upsert({key: `${phase}-${run}-text-${i}`, speaker: turn.speaker, text: turn.text, lang: turn.lang, isFinal: true});
          onTurnDone(phase, i);
        }, 700 + i * 900);
      });
    },
    [language, later, onTurnDone, seat, upsert, voice],
  );

  const reset = useCallback(
    (nextLanguage: Language = language) => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
      voice.stop();
      pendingStartRef.current = false;
      phaseRef.current = {phase: 'search', run: phaseRef.current.run + 1};
      setAdapter(createScriptedVoiceAdapter(SEARCH[nextLanguage]));
      setCaptions([]);
      setStage('idle');
      setSeatId('F');
      setHoldEndsAt(undefined);
      setDraft('');
      typedTurnRef.current = 0;
    },
    [language, voice],
  );

  const onOrbPress = () => {
    if (voice.isActive) {
      voice.stop();
      return;
    }
    if (stage === 'idle' && phaseRef.current.phase === 'search') {
      setIsTyping(false);
      voice.start();
      return;
    }
    // The booking has moved on: reopen the microphone without replaying it.
    setIsTyping(false);
    playPhase('listen', true);
  };

  // --- Approval -------------------------------------------------------------
  const allow = () => {
    setStage('paying');
    playPhase('confirm');
  };
  const deny = () => {
    setStage('released');
    playPhase('release');
  };
  const expire = () => {
    setStage('expired');
    playPhase('expire');
  };

  // --- Typing fallback --------------------------------------------------------
  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setDraft('');
    const run = phaseRef.current.run;
    const n = typedTurnRef.current;
    upsert({key: `typed-${run}-${n}`, speaker: 'user', text, isFinal: true});
    // Typed messages stand in for the person's next turn of the search script.
    if (stage === 'idle' || stage === 'options') {
      const userTurn = stage === 'idle' ? 0 : 2;
      typedTurnRef.current = n + 1;
      phaseRef.current = {phase: 'search', run};
      const reply = SEARCH[language][userTurn + 1];
      onTurnDone('search', userTurn);
      later(() => {
        upsert({key: `typed-${run}-${n}-reply`, speaker: 'assistant', text: reply.text, lang: reply.lang, isFinal: true});
        onTurnDone('search', userTurn + 1);
      }, 900);
    } else {
      typedTurnRef.current = n + 1;
      later(() => {
        upsert({
          key: `typed-${run}-${n}-reply`,
          speaker: 'assistant',
          text: language === 'en' ? 'Noted. Use the card on the side to finish the booking.' : 'تمام. كمّل الحجز من البطاقة اللي على الجنب.',
          lang: language === 'en' ? undefined : 'ar',
          isFinal: true,
        });
      }, 700);
    }
  };

  const status = agentStatus(stage, voice.state, voice.isActive);
  const steps = useMemo(() => planSteps(stage, seat), [stage, seat]);
  const approvalStatus = APPROVAL_STATUS[stage];
  const seatsLocked = reached(stage, 'approval');
  const showsHint = captions.length === 0;

  return (
    <div className="va-root" style={root}>
      <style>{VOICE_CSS}</style>

      <header className="va-header">
        <div className="va-brand">
          <span className="va-logo" aria-hidden="true">
            <Ticket size={18} />
          </span>
          <div className="min-w-0">
            <Text as="h1" type="large" weight="semibold" maxLines={1}>
              Harbour Hall
            </Text>
            <Text type="supporting" color="secondary" maxLines={1}>
              Voice booking assistant
            </Text>
          </div>
        </div>
        <div className="va-header-end">
          <AgentStatus status={status.status} label={status.label} isLive />
          <SegmentedControl
            label="Conversation language"
            size="sm"
            value={language}
            onChange={value => {
              const next = value as Language;
              setLanguage(next);
              reset(next);
            }}>
            <SegmentedControlItem value="en" label="English" />
            <SegmentedControlItem value="mixed" label="عربي + English" />
          </SegmentedControl>
          {(stage !== 'idle' || captions.length > 0) && (
            <Button label="Start over" variant="ghost" size="sm" icon={<RotateCcw size={16} />} onClick={() => reset()} />
          )}
        </div>
      </header>

      <div className="va-body">
        {/* Stage: the orb, captions and controls */}
        <main className="va-stage">
          <div className="va-event">
            <span>
              <Music size={16} aria-hidden="true" />
              <Text weight="semibold">The Midnight Orchestra</Text>
            </span>
            <span>
              <CalendarDays size={16} aria-hidden="true" />
              <Text color="secondary">Fri 12 Dec · 8:00 PM</Text>
            </span>
            <span>
              <MapPin size={16} aria-hidden="true" />
              <Text color="secondary">Harbour Hall, Main auditorium</Text>
            </span>
          </div>

          <div className="va-center">
            <VoiceSession state={voice.state} level={voice.level} size={isTyping ? 'md' : 'lg'} onPress={onOrbPress} />
            <div className="va-captions">
              {showsHint ? (
                <Text color="secondary" justify="center" display="block" className="va-hint mx-auto">
                  {language === 'en'
                    ? 'Tap the orb and ask for seats. Try “Two seats on Friday, close to the stage.”'
                    : 'اضغط على الدائرة واطلب مقاعدك، بالعربي أو بالإنجليزي.'}
                </Text>
              ) : (
                <LiveCaptions segments={captions} size="lg" maxSegments={3} />
              )}
            </div>

            {isTyping && (
              <div className="va-typing">
                <TextInput
                  label="Message"
                  isLabelHidden
                  value={draft}
                  onChange={setDraft}
                  onEnter={send}
                  placeholder={stage === 'idle' ? 'Two seats on Friday, close to the stage' : 'Type a message'}
                  hasAutoFocus
                />
                <IconButton label="Send" icon={<SendHorizontal size={16} className="rtl:-scale-x-100" />} onClick={send} />
              </div>
            )}
          </div>

          <div className="va-dock">
            <VoiceSessionControl
              label={voice.isMuted ? 'Unmute' : 'Mute'}
              icon={voice.isMuted ? <MicOff size={22} /> : <Mic size={22} />}
              isPressed={voice.isMuted}
              isDisabled={!voice.isActive}
              onPress={() => (voice.isMuted ? voice.unmute() : voice.mute())}
            />
            <VoiceSessionControl
              label="Interrupt"
              icon={<Hand size={22} />}
              isDisabled={voice.state !== 'speaking'}
              onPress={voice.interrupt}
            />
            <VoiceSessionControl
              label={isTyping ? 'Voice' : 'Type'}
              icon={isTyping ? <Mic size={22} /> : <Keyboard size={22} />}
              isPressed={isTyping}
              onPress={() => {
                const next = !isTyping;
                setIsTyping(next);
                if (next) voice.stop();
              }}
            />
            <VoiceSessionControl label="End" icon={<PhoneOff size={22} />} tone="end" isDisabled={!voice.isActive} onPress={voice.stop} />
          </div>
        </main>

        {/* Results: cards slide in as the conversation moves on */}
        <aside className="va-panel" aria-label="Booking">
          {!reached(stage, 'options') ? (
            <div className="va-panel-empty">
              <Ticket size={28} aria-hidden="true" />
              <Text weight="semibold">Seats will show up here</Text>
              <Text type="supporting" color="secondary">
                Ask by voice or type. You approve every payment.
              </Text>
            </div>
          ) : (
            <>
              <section className="va-section va-reveal" aria-labelledby="va-seats">
                <Text as="h2" type="large" weight="semibold" id="va-seats">
                  Seats on Friday
                </Text>
                {SEATS.map(option => (
                  <SelectableCard
                    key={option.id}
                    label={seatLine(option)}
                    isSelected={seatId === option.id}
                    isDisabled={seatsLocked && seatId !== option.id}
                    onChange={selected => {
                      if (selected && !seatsLocked) setSeatId(option.id);
                    }}
                    padding={3}>
                    <div className="va-seat">
                      <div className="va-seat-top">
                        <Text weight="semibold">{option.area}</Text>
                        <Text weight="semibold" hasTabularNumbers>
                          {priceEach(option)}
                        </Text>
                      </div>
                      <Text type="supporting" color="secondary">
                        {option.seats} · {option.view}
                      </Text>
                      <div className="va-seat-bottom">
                        <Confidence
                          level={option.confidence}
                          value={option.confidenceValue}
                          label={option.confidenceLabel}
                          reason={option.confidenceReason}
                          variant="badge"
                        />
                      </div>
                    </div>
                  </SelectableCard>
                ))}
              </section>

              {reached(stage, 'holding') && (
                <div className="va-reveal">
                  <AgentPlan title="Booking plan" steps={steps} />
                </div>
              )}

              {approvalStatus && (
                <div className="va-reveal">
                  <AgentApproval
                    title={payTitle(seat)}
                    description="Seats are held while you decide. Nothing is charged until you allow it."
                    risk="medium"
                    details={[
                      {label: 'Seats', value: seatLine(seat)},
                      {label: 'Price', value: priceTimesTwo(seat)},
                      {label: 'Card', value: 'Visa •••• 4821'},
                    ]}
                    status={approvalStatus}
                    expiresAt={approvalStatus === 'pending' ? holdEndsAt : undefined}
                    onExpire={expire}
                    allowLabel="Pay and book"
                    denyLabel="Release seats"
                    onAllow={allow}
                    onDeny={deny}
                  />
                </div>
              )}

              {stage === 'confirmed' && (
                <Card padding={4} className="va-reveal">
                  <div className="va-ticket">
                    <div className="va-ticket-row">
                      <Badge variant="success" label="Paid" />
                      <Text type="supporting" color="secondary" hasTabularNumbers>
                        Booking HH-48213
                      </Text>
                    </div>
                    <Text weight="semibold">2 tickets · The Midnight Orchestra</Text>
                    <Text color="secondary">{seatLine(seat)}</Text>
                    <Text type="supporting" color="secondary">
                      Fri 12 Dec · Doors open 7:15 PM
                    </Text>
                    <div className="va-ticket-row">
                      <Button label="Open in wallet" variant="primary" size="sm" icon={<Wallet size={16} />} />
                      <Button label="Share tickets" variant="secondary" size="sm" />
                    </div>
                  </div>
                </Card>
              )}

              {(stage === 'released' || stage === 'expired') && (
                <Card padding={4} variant="muted" className="va-reveal">
                  <div className="va-ticket">
                    <Text weight="semibold">Seats released</Text>
                    <Text type="supporting" color="secondary">
                      Nothing was charged. Saturday still has seats in the circle.
                    </Text>
                    <div className="va-ticket-row">
                      <Button label="Start over" variant="secondary" size="sm" icon={<RotateCcw size={16} />} onClick={() => reset()} />
                    </div>
                  </div>
                </Card>
              )}
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
