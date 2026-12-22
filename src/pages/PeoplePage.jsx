import { Records, History, name, dated, notes } from '@/components/Records';
import { zone } from '@/lib/calendar';
import { fmtDay } from '@/lib/dates';

const fields = [name('Name'), { key:'contact', label:'Contact details', optional:true },
  { key:'birthday', label:'Birthday', type:'date', optional:true },
  { key:'followUp', label:'Follow-up reminder', type:'date', optional:true },
  { key:'time', label:'Reminder time', type:'time', initial:'10:00' },
  { key:'conversations', label:'Conversation', fields:[dated, { key:'text', label:'What you discussed', type:'long' }] }, notes];

export function PeoplePage() {
  return <Records path="/people" title="People" singular="person" fields={fields} searchable
    prepare={(r, old) => ({ ...r, zone:old.zone || zone() })}
    empty="Add someone to remember a conversation, birthday or follow-up.">
    {(r) => <>
      {r.contact && <p>{r.contact}</p>}
      {r.birthday && <p className="text-sm text-muted">Birthday · {fmtDay(r.birthday, 'month')}</p>}
      {r.followUp && <p className="text-sm font-semibold text-accent-ink">Follow up · {fmtDay(r.followUp)} · {r.time}</p>}
      <History label="Conversations" rows={r.conversations}>{(entry) => <p className="whitespace-pre-wrap">{entry.text}</p>}</History>
    </>}
  </Records>;
}
