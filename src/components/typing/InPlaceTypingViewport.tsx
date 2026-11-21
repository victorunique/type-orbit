import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type {
  CaretStyleOption,
  LanguageCode,
  LineHeightOption,
  RestartShortcutOption,
  TextSizeOption,
  TextWidthOption,
} from '@/types/schema';
import type { TargetToken } from '@/engine/matcher/textMatcher';
import { resolveShortcutAction, type TypingSessionStatus } from '@/engine/typing/typingStateMachine';
import { isModifierOrControlKey } from '@/engine/timing/monotonicTimer';

export interface InPlaceTypingViewportProps {
  readonly tokens: readonly TargetToken[];
  readonly cursorIndex: number;
  readonly errorBuffer: readonly string[];
  readonly status: TypingSessionStatus;
  readonly language: LanguageCode;
  readonly textSize: TextSizeOption;
  readonly lineHeight: LineHeightOption;
  readonly textWidth: TextWidthOption;
  readonly caretStyle: CaretStyleOption;
  readonly restartShortcut: RestartShortcutOption;
  readonly autoFocus: boolean;
  readonly showCoordinatesDebug?: boolean;
  readonly onCompositionStart: () => void;
  readonly onCompositionEnd: (text: string) => void;
  readonly onCommitText: (text: string) => void;
  readonly onBackspace: () => void;
  readonly onTogglePause: () => void;
  readonly onRestart: () => void;
}

const SIZE_CLASSES: Readonly<Record<TextSizeOption, string>> = { small: 'text-xl', medium: 'text-2xl', large: 'text-[28px]', xlarge: 'text-[32px]' };
const LINE_HEIGHT_CLASSES: Readonly<Record<LineHeightOption, string>> = { compact: 'leading-[1.7]', relaxed: 'leading-[2.0]', spacious: 'leading-[2.3]' };
const WIDTH_CLASSES: Readonly<Record<TextWidthOption, string>> = { narrow: 'max-w-[640px]', medium: 'max-w-[820px]', wide: 'max-w-[1024px]' };
const CARET_CLASS: Readonly<Record<CaretStyleOption, string>> = { line: 'caret-line', block: 'caret-block', underline: 'caret-underline' };

const TokenSpan = memo(function TokenSpan(props: {
  readonly token: TargetToken;
  readonly isCurrent: boolean;
  readonly caretStyle: CaretStyleOption;
  readonly floatingWrongText?: string;
  readonly currentRef?: React.Ref<HTMLSpanElement>;
}): React.JSX.Element {
  const { token, isCurrent, caretStyle, floatingWrongText, currentRef } = props;
  let colorClass = 'text-[var(--text-untyped)]';
  if (token.state === 'correct') colorClass = 'text-[var(--text-correct)]';
  else if (token.state === 'corrected') colorClass = 'text-[var(--text-correct)] token-corrected';
  else if (token.state === 'incorrect') colorClass = 'bg-[var(--bg-incorrect)] text-[var(--text-incorrect)] underline decoration-rose-500 rounded-sm';
  else if (isCurrent) colorClass = `text-[var(--text-current)] bg-[var(--bg-current)] rounded-sm ${CARET_CLASS[caretStyle]}`;

  return (
    <span ref={currentRef} data-token-index={token.index} className={`relative inline ${colorClass}`}>
      {floatingWrongText && (
        <span data-testid="floating-error-badge" aria-hidden="true" className="pointer-events-none absolute -top-5 left-0 z-10 whitespace-nowrap rounded bg-rose-600 px-1 text-xs font-bold leading-tight text-white shadow">
          {floatingWrongText}
        </span>
      )}
      {token.char === '\n' ? '↵\n' : token.char}
    </span>
  );
});

function handleViewportKeyDown(
  e: React.KeyboardEvent<HTMLTextAreaElement>,
  isComposingRef: React.MutableRefObject<boolean>,
  tabArmedRef: React.MutableRefObject<boolean>,
  props: InPlaceTypingViewportProps,
): void {
  const composing = isComposingRef.current || e.nativeEvent.isComposing;
  if (composing) return;
  if (tabArmedRef.current && e.key === 'Enter') {
    e.preventDefault();
    tabArmedRef.current = false;
    props.onRestart();
    return;
  }
  tabArmedRef.current = false;
  const action = resolveShortcutAction(e.key, composing, props.restartShortcut);
  if (action === 'toggle-pause') { e.preventDefault(); props.onTogglePause(); return; }
  if (action === 'restart') { e.preventDefault(); props.onRestart(); return; }
  if (action === 'arm-restart') { e.preventDefault(); tabArmedRef.current = true; return; }
  if (e.key === 'Backspace') { e.preventDefault(); props.onBackspace(); return; }
  if (isModifierOrControlKey(e.key)) return;
}

export function InPlaceTypingViewport(props: InPlaceTypingViewportProps): React.JSX.Element {
  const { tokens, cursorIndex, errorBuffer, status, language, textSize, lineHeight, textWidth, caretStyle, autoFocus, showCoordinatesDebug } = props;
  const activeSpanRef = useRef<HTMLSpanElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isComposingRef = useRef(false);
  const tabArmedRef = useRef(false);
  const [imeCoords, setImeCoords] = useState({ x: 0, y: 0 });
  const [scrollTopOffset, setScrollTopOffset] = useState(0);

  useEffect(() => {
    if (autoFocus && status !== 'completed' && status !== 'paused') {
      textareaRef.current?.focus({ preventScroll: true });
    }
  }, [autoFocus, status, tokens.length]);

  useLayoutEffect(() => {
    const activeEl = activeSpanRef.current;
    if (!activeEl) return;
    const lineStep = Math.max(40, activeEl.offsetHeight);
    const nextScroll = Math.max(0, activeEl.offsetTop - lineStep);
    setScrollTopOffset(nextScroll);
    setImeCoords({ x: activeEl.offsetLeft, y: Math.max(0, activeEl.offsetTop - nextScroll + lineStep - 4) });
  }, [cursorIndex, tokens.length, textSize, lineHeight]);

  return (
    <div className={`mx-auto w-full ${WIDTH_CLASSES[textWidth]}`}>
      <div data-testid="typing-viewport" onClick={() => textareaRef.current?.focus({ preventScroll: true })} className="relative cursor-text overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-8 shadow-sm" style={{ height: '13.5rem' }}>
        <textarea
          ref={textareaRef}
          data-testid="typing-hidden-input"
          aria-label="Typing input area"
          autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
          onKeyDown={(e) => handleViewportKeyDown(e, isComposingRef, tabArmedRef, props)}
          onInput={(e) => {
            if (isComposingRef.current) return;
            const val = e.currentTarget.value;
            if (val.length > 0) { e.currentTarget.value = ''; props.onCommitText(val); }
          }}
          onCompositionStart={() => { isComposingRef.current = true; props.onCompositionStart(); }}
          onCompositionEnd={(e) => {
            isComposingRef.current = false;
            const committed = e.data || e.currentTarget.value;
            e.currentTarget.value = '';
            props.onCompositionEnd(committed);
          }}
          onPaste={(e) => e.preventDefault()}
          onDrop={(e) => e.preventDefault()}
          style={{ position: 'absolute', top: 0, left: 0, width: showCoordinatesDebug ? '6px' : '1px', height: showCoordinatesDebug ? '20px' : '1.2em', opacity: showCoordinatesDebug ? 0.8 : 0, background: showCoordinatesDebug ? '#38bdf8' : 'transparent', pointerEvents: 'none', transform: `translate3d(${imeCoords.x}px, ${imeCoords.y}px, 0)` }}
        />
        {status === 'ready' && <div className="mb-2 text-xs font-medium uppercase tracking-wider text-[var(--accent-primary)]">Start typing to begin</div>}
        <div className={`select-none whitespace-pre-wrap break-words transition-transform duration-150 ${language === 'zh' ? 'typing-font-zh' : 'typing-font-en'} ${SIZE_CLASSES[textSize]} ${LINE_HEIGHT_CLASSES[lineHeight]}`} style={{ transform: `translate3d(0, -${scrollTopOffset}px, 0)` }}>
          {tokens.map((token, idx) => (
            <TokenSpan key={token.index} token={token} isCurrent={idx === cursorIndex} caretStyle={caretStyle} floatingWrongText={idx === cursorIndex && errorBuffer.length > 0 ? errorBuffer.join('') : undefined} currentRef={idx === cursorIndex ? activeSpanRef : undefined} />
          ))}
        </div>
      </div>
      {errorBuffer.length > 0 && (
        <div role="status" aria-live="polite" data-testid="backspace-hint" className="mt-2 flex items-center justify-center gap-2 text-xs font-medium text-[var(--text-incorrect)]">
          <span>Mistake detected ({errorBuffer.join('')}) - Press Backspace (x{errorBuffer.length}) to fix</span>
        </div>
      )}
    </div>
  );
}
