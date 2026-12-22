export function netWorth(row) {
  return row.entries.reduce((n, item) => n + (item.kind === 'Liability' ? -1 : 1) * item.amountPaise, 0);
}
