const TX_KEY = "pos-transactions";
const CAT_KEY = "pos-custom-categories";

export function loadTransactions() {
  try {
    const raw = localStorage.getItem(TX_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveTransactions(list) {
  localStorage.setItem(TX_KEY, JSON.stringify(list));
}

export function addTransaction(tx) {
  const list = loadTransactions();
  list.unshift(tx); // newest first
  saveTransactions(list);
  return list;
}

export function deleteTransaction(id) {
  const list = loadTransactions().filter((t) => t.id !== id);
  saveTransactions(list);
  return list;
}

// Extra category requirement
export function loadCustomCategories() {
  try {
    const raw = localStorage.getItem(CAT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addCustomCategory(name) {
  const clean = String(name || "").trim();
  if (!clean) return loadCustomCategories();

  const list = loadCustomCategories();
  const exists = list.some((c) => c.toLowerCase() === clean.toLowerCase());

  if (!exists) {
    list.push(clean);
    localStorage.setItem(CAT_KEY, JSON.stringify(list));
  }
  return list;
}
