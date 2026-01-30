import { useMemo, useState } from "react";
import products from "../data/product-item.json";
import {
  addTransaction,
  deleteTransaction,
  loadTransactions,
  addCustomCategory,
  loadCustomCategories,
} from "../utils/storage";

function uid() {
  return crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random();
}

export default function SalesJournal() {
  const [txs, setTxs] = useState(() => loadTransactions());
  const [customCats, setCustomCats] = useState(() => loadCustomCategories());

  const [productId, setProductId] = useState(products[0]?.id || "");
  const [qty, setQty] = useState(1);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));

  const [catMode, setCatMode] = useState("auto"); // auto | other
  const [customCategory, setCustomCategory] = useState("");

  const product = useMemo(
    () => products.find((p) => p.id === productId),
    [productId]
  );

  const price = product?.price || 0;
  const autoCategory = product?.category || "Unknown";
  const total = Number(qty || 0) * Number(price || 0);

  const finalCategory =
    catMode === "other" ? (customCategory.trim() || "Other") : autoCategory;

  function onAddSale(e) {
    e.preventDefault();

    const q = Number(qty);
    if (!product) return;
    if (!date) return;
    if (!Number.isFinite(q) || q <= 0) return;

    if (catMode === "other" && customCategory.trim()) {
      const updatedCats = addCustomCategory(customCategory.trim());
      setCustomCats(updatedCats);
    }

    const tx = {
      id: uid(),
      productId: product.id,
      productName: product.name,
      category: finalCategory,
      price: product.price,
      qty: q,
      date,
      total: q * product.price,
    };

    const updated = addTransaction(tx);
    setTxs(updated);

    setQty(1);
    setCustomCategory("");
    setCatMode("auto");
  }

  function onDelete(id) {
    const updated = deleteTransaction(id);
    setTxs(updated);
  }

  const grandTotal = txs.reduce((acc, t) => acc + (Number(t.total) || 0), 0);

  return (
    <div className="grid" style={{ gap: 16 }}>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Sales Journal</h2>
        <p className="muted">Add a sale → save to localStorage → show in the table.</p>

        <form onSubmit={onAddSale} className="row">
          <div className="field">
            <label>Product</label>
            <select value={productId} onChange={(e) => setProductId(e.target.value)}>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (฿{p.price})
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>Quantity</label>
            <input
              type="number"
              min="1"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
            />
          </div>

          <div className="field">
            <label>Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>

          <div className="field">
            <label>Category</label>
            <select value={catMode} onChange={(e) => setCatMode(e.target.value)}>
              <option value="auto">Auto ({autoCategory})</option>
              <option value="other">Other (custom)</option>
            </select>
          </div>

          {catMode === "other" && (
            <div className="field">
              <label>Custom category</label>
              <input
                placeholder="e.g., Add-ons"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                list="customCats"
              />
              <datalist id="customCats">
                {customCats.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
          )}

          <div className="field">
            <label>Total</label>
            <input value={`฿${total}`} readOnly />
          </div>

          <button className="btn" type="submit">
            Add Sale
          </button>
        </form>
      </div>

      <div className="card">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div>
            <h3 style={{ margin: 0 }}>Transactions</h3>
            <p className="muted" style={{ marginTop: 6 }}>
              Total transactions: <span className="badge">{txs.length}</span>
            </p>
          </div>

          <div className="card" style={{ padding: 12 }}>
            <div className="muted">Grand Total</div>
            <div style={{ fontSize: 18, fontWeight: 800 }}>฿{grandTotal}</div>
          </div>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Item</th>
                <th>Category</th>
                <th>Price</th>
                <th>Qty</th>
                <th>Total</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {txs.length === 0 ? (
                <tr>
                  <td colSpan="7" className="muted">
                    No transactions yet. Add one above.
                  </td>
                </tr>
              ) : (
                txs.map((t) => (
                  <tr key={t.id}>
                    <td>{t.date}</td>
                    <td>{t.productName}</td>
                    <td>{t.category}</td>
                    <td>฿{t.price}</td>
                    <td>{t.qty}</td>
                    <td>฿{t.total}</td>
                    <td>
                      <button className="btn danger" onClick={() => onDelete(t.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
