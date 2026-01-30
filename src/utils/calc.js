export function sumTotal(transactions) {
  return transactions.reduce((acc, t) => acc + (Number(t.total) || 0), 0);
}

export function groupSum(transactions, keyFn) {
  const map = new Map();
  for (const t of transactions) {
    const key = keyFn(t);
    const cur = map.get(key) || 0;
    map.set(key, cur + (Number(t.total) || 0));
  }
  return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
}

export function groupQty(transactions, keyFn) {
  const map = new Map();
  for (const t of transactions) {
    const key = keyFn(t);
    const cur = map.get(key) || 0;
    map.set(key, cur + (Number(t.qty) || 0));
  }
  return Array.from(map.entries()).map(([name, qty]) => ({ name, qty }));
}

export function lineByDate(transactions) {
  const map = new Map();
  for (const t of transactions) {
    const d = t.date; // "YYYY-MM-DD"
    const cur = map.get(d) || 0;
    map.set(d, cur + (Number(t.total) || 0));
  }
  return Array.from(map.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, total]) => ({ date, total }));
}

// period: daily / weekly / monthly
export function filterByPeriod(transactions, period) {
  const now = new Date();
  const start = new Date(now);

  if (period === "daily") start.setDate(now.getDate() - 1);
  else if (period === "weekly") start.setDate(now.getDate() - 7);
  else if (period === "monthly") start.setDate(now.getDate() - 30);
  else return transactions;

  const startTime = start.getTime();

  return transactions.filter((t) => {
    const time = new Date(t.date + "T00:00:00").getTime();
    return time >= startTime;
  });
}
