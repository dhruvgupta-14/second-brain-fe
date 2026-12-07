import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/cn';

let openSheets = 0;

/**
 * Bottom sheet on phones, centred dialog on larger screens.
 * Closes on Escape, backdrop tap, or the × button. Locks page scroll while open.
 */
export function Sheet({ open, onClose, title, description, children, footer, size = 'md', className, autoFocus = true }) {
  const panel = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement;
    openSheets++;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeRef.current();
      }
    };
    window.addEventListener('keydown', onKey);
    // Focus the first field (or the panel) so typing starts immediately.
    requestAnimationFrame(() => {
      const el = panel.current;
      const first = autoFocus
        ? (el?.querySelector('[data-autofocus]') ?? el?.querySelector('input:not([type=hidden]):not([type=file]):not([type=date]), textarea'))
        : null;
      (first ?? el)?.focus({ preventScroll: true });
    });
    return () => {
      window.removeEventListener('keydown', onKey);
      if (--openSheets === 0) document.body.style.overflow = '';
      previous?.focus?.({ preventScroll: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- focus only when opening
  }, [open]);

  if (!open) return null;

  const widths = { sm: 'sm:max-w-md', md: 'sm:max-w-lg', lg: 'sm:max-w-2xl', xl: 'sm:max-w-3xl' };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div className="absolute inset-0 animate-fade bg-black/40 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={cn(
          'relative flex max-h-[92dvh] w-full animate-rise flex-col rounded-t-3xl bg-card shadow-2xl outline-none sm:rounded-3xl',
          widths[size],
          className,
        )}
      >
        <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-line sm:hidden" aria-hidden />
        {(title || description) && (
          <div className="flex items-start gap-3 px-5 pt-4 pb-2 sm:px-6 sm:pt-6">
            <div className="min-w-0 flex-1">
              {title && <h2 className="text-xl font-semibold">{title}</h2>}
              {description && <p className="mt-1 text-sm text-muted">{description}</p>}
            </div>
            <button type="button" onClick={onClose} aria-label="Close" className="-mt-1 -mr-2 rounded-full p-2 text-muted hover:bg-sunken hover:text-ink">
              <X className="h-5 w-5" />
            </button>
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5 sm:px-6">{children}</div>
        {footer && <div className="pb-safe flex items-center gap-2 border-t border-line px-5 py-3 sm:px-6">{footer}</div>}
        {!footer && <div className="pb-safe" />}
      </div>
    </div>,
    document.body,
  );
}
