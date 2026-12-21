import { Trash2 } from 'lucide-react';
import { useId } from 'react';
import { Button } from './Button';
import { ConfirmButton } from './ConfirmButton';
import { FormError } from './Field';
import { Sheet } from './Sheet';

/** Consistent actions for create/edit sheets. The caller owns validation and data. */
export function FormSheet({
  title, description, size, children, onClose, onSubmit, onDelete,
  submitLabel = 'Save', disabled = false, busy = false, error,
}) {
  const formId = useId();
  function submit(event) {
    event.preventDefault();
    if (!busy && !disabled) onSubmit();
  }

  return (
    <Sheet open title={title} description={description} size={size} onClose={() => !busy && onClose()}
      footer={
        <div className="flex w-full flex-wrap items-center justify-end gap-2 pb-3">
          {onDelete && (
            <ConfirmButton disabled={busy} onConfirm={onDelete} confirmText="Delete now"
              className="mr-auto min-h-11 gap-1 px-2 text-[13px] sm:px-3 sm:text-sm">
              <Trash2 size={16} aria-hidden /> Delete
            </ConfirmButton>
          )}
          <Button variant="ghost" className="min-h-11 px-2 sm:px-4" disabled={busy} onClick={onClose}>Cancel</Button>
          <Button type="submit" form={formId} className="min-h-11 px-3 sm:px-5" disabled={disabled} loading={busy}>{submitLabel}</Button>
        </div>
      }>
      <form id={formId} onSubmit={submit} aria-busy={busy}>
        <fieldset disabled={busy} className="min-w-0 space-y-4 pt-2">
          {children}
          <FormError>{error}</FormError>
        </fieldset>
      </form>
    </Sheet>
  );
}
