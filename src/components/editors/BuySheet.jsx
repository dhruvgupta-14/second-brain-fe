import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { api, errorText } from '@/api/client';
import { useAction } from '@/api/hooks';
import { BUY_KIND, BUY_KIND_ORDER, BUY_STATUS, PRIORITY } from '@/lib/labels';
import { AreaSelect, GoalSelect } from '../pickers';
import { Button } from '../ui/Button';
import { Chip } from '../ui/bits';
import { ConfirmButton } from '../ui/ConfirmButton';
import { Field, FormError, Input, Segmented, Select, Textarea } from '../ui/Field';
import { Sheet } from '../ui/Sheet';

const blank = {
  title: '',
  kind: 'PRODUCT',
  approxPrice: '',
  actualPrice: '',
  why: '',
  url: '',
  priority: 'MEDIUM',
  status: 'WANT',
  targetDate: '',
  goalId: null,
  lifeAreaId: null,
};

const PLACEHOLDER = {
  PRODUCT: 'e.g. Noise-cancelling headphones',
  SERVICE: 'e.g. Full body health check-up',
  TRIP: 'e.g. Weekend in Rishikesh',
  OTHER: 'What do you want?',
};

const toNumber = (v) => (v === '' || v == null ? null : Number(v));

function PriceInput({ id, value, onChange, placeholder }) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[15px] text-muted">₹</span>
      <Input id={id} type="number" inputMode="decimal" min={0} step="any" value={value} onChange={onChange} placeholder={placeholder} className="pl-8" />
    </div>
  );
}

/** Create or edit a buylist item. `item` is an existing one, or defaults for a new one. */
export function BuySheet({ item, onClose }) {
  const editing = Boolean(item?.id);
  const [f, setF] = useState(() => ({
    ...blank,
    ...item,
    approxPrice: item?.approxPrice ?? '',
    actualPrice: item?.actualPrice ?? '',
    url: item?.url ?? '',
    targetDate: item?.targetDate ?? '',
  }));
  const set = (k) => (v) => setF((s) => ({ ...s, [k]: v?.target ? v.target.value : v }));

  const save = useAction((body) => (editing ? api(`/buylist/${item.id}`, { method: 'PATCH', body }) : api('/buylist', { method: 'POST', body })));
  const remove = useAction(() => api(`/buylist/${item.id}`, { method: 'DELETE' }));

  const submit = (e) => {
    e.preventDefault();
    save.mutate(
      {
        title: f.title,
        kind: f.kind,
        approxPrice: toNumber(f.approxPrice),
        actualPrice: f.status === 'BOUGHT' ? toNumber(f.actualPrice) : (item?.actualPrice ?? null),
        why: f.why ?? '',
        url: f.url.trim() || null,
        priority: f.priority,
        status: f.status,
        targetDate: f.targetDate || null,
        goalId: f.goalId || null,
        lifeAreaId: f.lifeAreaId || null,
      },
      {
        onSuccess: () => {
          toast.success(editing ? 'Saved' : 'Added to your buylist');
          onClose();
        },
      },
    );
  };

  return (
    <Sheet
      open
      onClose={onClose}
      title={editing ? 'Edit' : 'Add to buylist'}
      footer={
        <>
          {editing && (
            <ConfirmButton size="sm" onConfirm={() => remove.mutate(undefined, { onSuccess: () => (toast('Removed from buylist'), onClose()) })}>
              <Trash2 className="h-4 w-4" /> Delete
            </ConfirmButton>
          )}
          <div className="flex-1" />
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="buy-form" loading={save.isPending} disabled={!f.title.trim()}>
            {editing ? 'Save' : 'Add'}
          </Button>
        </>
      }
    >
      <form id="buy-form" onSubmit={submit} className="space-y-4 pt-1">
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Kind">
          {BUY_KIND_ORDER.map((k) => (
            <Chip key={k} active={f.kind === k} onClick={() => set('kind')(k)} icon={BUY_KIND[k].icon} color={BUY_KIND[k].color}>
              {BUY_KIND[k].label}
            </Chip>
          ))}
        </div>
        <Input value={f.title} onChange={set('title')} placeholder={PLACEHOLDER[f.kind]} className="text-base font-semibold" maxLength={200} aria-label="Title" />
        <Field label="Why do you want it?">
          <Textarea value={f.why ?? ''} onChange={set('why')} placeholder="What it would change, why now…" minRows={2} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Approx. price" htmlFor="buy-price">
            <PriceInput id="buy-price" value={f.approxPrice} onChange={set('approxPrice')} placeholder="e.g. 25000" />
          </Field>
          <Field label="Buy by" htmlFor="buy-date">
            <Input id="buy-date" type="date" value={f.targetDate} onChange={set('targetDate')} />
          </Field>
        </div>
        <Field label="Priority">
          <Segmented value={f.priority} onChange={set('priority')} size="sm" options={['LOW', 'MEDIUM', 'HIGH'].map((p) => ({ value: p, label: PRIORITY[p] }))} />
        </Field>
        <Field label="Link" htmlFor="buy-url">
          <Input id="buy-url" type="url" inputMode="url" value={f.url} onChange={set('url')} placeholder="Product page, booking site…" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Goal" htmlFor="buy-goal">
            <GoalSelect id="buy-goal" value={f.goalId} onChange={set('goalId')} />
          </Field>
          <Field label="Life area" htmlFor="buy-area">
            <AreaSelect id="buy-area" value={f.lifeAreaId} onChange={set('lifeAreaId')} />
          </Field>
        </div>
        {editing && (
          <div className="grid grid-cols-2 gap-3">
            <Field label="Status" htmlFor="buy-status">
              <Select id="buy-status" value={f.status} onChange={set('status')}>
                {Object.entries(BUY_STATUS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </Select>
            </Field>
            {f.status === 'BOUGHT' && (
              <Field label="Actually paid" htmlFor="buy-actual">
                <PriceInput id="buy-actual" value={f.actualPrice} onChange={set('actualPrice')} placeholder={f.approxPrice ? String(f.approxPrice) : 'e.g. 23500'} />
              </Field>
            )}
          </div>
        )}
        <FormError>{errorText(save.error ?? remove.error)}</FormError>
      </form>
    </Sheet>
  );
}
