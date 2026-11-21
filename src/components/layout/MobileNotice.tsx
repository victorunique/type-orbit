import { Keyboard } from 'lucide-react';
import { useAppStore } from '@/app/useAppStore';

export function MobileNotice(): React.JSX.Element {
  const { mobileKeyboardBypass, setMobileKeyboardBypass } = useAppStore();
  if (mobileKeyboardBypass) return <></>;

  return (
    <div
      data-testid="mobile-keyboard-notice"
      className="mb-4 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 md:hidden"
    >
      <div className="flex items-start gap-3">
        <Keyboard className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-amber)]" />
        <div className="space-y-2">
          <p className="text-sm font-medium text-[var(--text-primary)]">
            Type Orbit works best with a physical keyboard. Please use a desktop, laptop or tablet with a keyboard.
          </p>
          <button
            type="button"
            onClick={() => setMobileKeyboardBypass(true)}
            className="rounded-lg bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-semibold text-slate-950"
          >
            I have a physical keyboard connected - Enter Practice
          </button>
        </div>
      </div>
    </div>
  );
}
