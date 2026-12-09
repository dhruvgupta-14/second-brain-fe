import { ArrowLeft, Search } from 'lucide-react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { IconButton } from './ui/Button';

/**
 * Big serif title, optional subtitle, actions on the right. Search button shows on phones.
 * With a back button, phones get a toolbar row (back · actions) and the title on its own
 * full-width row, so a long title isn't squeezed between buttons. From md up it's one row.
 */
export function PageHeader({ title, subtitle, eyebrow, actions, back }) {
  const navigate = useNavigate();
  const ctx = useOutletContext();
  return (
    <header className={cn('mb-6 flex items-start gap-3', back && 'flex-wrap md:flex-nowrap')}>
      {back && (
        <IconButton
          label="Back"
          icon={ArrowLeft}
          variant="secondary"
          className="md:mt-1"
          onClick={() => (window.history.length > 1 ? navigate(-1) : navigate(back))}
        />
      )}
      <div className={cn('min-w-0 flex-1', back && 'order-last basis-full md:order-none md:basis-0')}>
        {eyebrow && <p className="mb-1 text-[13px] font-semibold tracking-wide text-muted uppercase">{eyebrow}</p>}
        <h1 className="text-[30px] font-semibold sm:text-[36px]">{title}</h1>
        {subtitle && <p className="mt-1 text-[15px] text-muted">{subtitle}</p>}
      </div>
      <div className={cn('flex shrink-0 items-center gap-1.5 pt-1', back && 'ml-auto pt-0 md:ml-0 md:pt-1')}>
        {actions}
        {ctx?.openSearch && <IconButton label="Search" icon={Search} variant="secondary" className="md:hidden" onClick={ctx.openSearch} />}
      </div>
    </header>
  );
}
