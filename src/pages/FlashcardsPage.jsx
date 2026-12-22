import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { api, errorText } from '@/api/client';
import { useGet, useAction } from '@/api/hooks';
import { PageHeader } from '@/components/PageHeader';
import { Card, ErrorState, Skeleton } from '@/components/ui/bits';
import { Button } from '@/components/ui/Button';
import { fmtDay, localDay } from '@/lib/dates';

export function FlashcardsPage() {
  const today = localDay();
  const { data, error, isPending, refetch } = useGet('/flashcards', { today });
  const [shown, reveal] = useState('');
  const review = useAction('/flashcards', (grade) => api('/flashcards/' + data.card.id, { method:'POST', body:{ grade, today } }));
  const card = data?.card;
  function grade(value) {
    review.mutate(value, {
      onSuccess: (result) => toast.success('Next review · ' + fmtDay(result.reviewDate)),
      onError: (e) => { toast.error(errorText(e)); refetch(); },
    });
  }
  return <div>
    <PageHeader title="Flashcards" subtitle="Every saved term becomes a card. Rate your recall to schedule its next review." />
    {isPending ? <Skeleton className="h-48" /> : error ? <ErrorState error={error} onRetry={refetch} /> :
      <Card className="mx-auto max-w-xl space-y-5 p-5 text-center">
        {card ? <>
          <p className="text-sm text-muted">{data.remaining} due</p>
          <h2 className="py-5 text-3xl">{card.term}</h2>
          {shown !== card.id ? <Button onClick={() => reveal(card.id)}>Reveal answer</Button> : <>
            <p className="whitespace-pre-wrap text-left">{card.definition}</p>
            {card.example && <p className="text-left text-sm text-muted">{card.example}</p>}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {['Again','Hard','Good','Easy'].map((v) => <Button variant="soft" disabled={review.isPending} key={v} onClick={() => grade(v)}>{v}</Button>)}
            </div>
          </>}
        </> : <p>{data.next ? 'Caught up. Next review on ' + fmtDay(data.next) : 'Save a term to start reviewing.'}</p>}
        <Link className="block py-2 font-semibold text-accent-ink" to="/terms">Open Terms →</Link>
      </Card>}
  </div>;
}
