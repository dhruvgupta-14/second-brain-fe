import { ArrowLeft, Search } from 'lucide-react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { IconButton } from './ui/Button';

/** Big serif title, optional subtitle, actions on the right. Search button shows on phones. */
export function PageHeader({ title, subtitle, eyebrow, actions, back }) {
  const navigate = useNavigate();
  const ctx = useOutletContext();
  return (
    <header className="mb-6 flex items-start gap-3">
      {back && (
        <IconButton
          label="Back"
          icon={ArrowLeft}
          variant="secondary"
          className="mt-1"
          onClick={() => (window.history.length > 1 ? navigate(-1) : navigate(back))}
        />
      )}
      <div className="min-w-0 flex-1">
        {eyebrow && <p className="mb-1 text-[13px] font-semibold tracking-wide text-muted uppercase">{eyebrow}</p>}
        <h1 className="text-[30px] font-semibold sm:text-[36px]">{title}</h1>
        {subtitle && <p className="mt-1 text-[15px] text-muted">{subtitle}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-1.5 pt-1">
        {actions}
        {ctx?.openSearch && <IconButton label="Search" icon={Search} variant="secondary" className="md:hidden" onClick={ctx.openSearch} />}
      </div>
    </header>
  );
}
