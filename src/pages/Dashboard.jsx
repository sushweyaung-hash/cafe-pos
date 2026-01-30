import { useMemo, useState } from "react";
import { loadTransactions } from "../utils/storage";
import {
  sumTotal,
  groupSum,
  groupQty,
  lineByDate,
  filterByPeriod,
} from "../utils/calc";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Legend,
  Cell,
} from "recharts";

export default function Dashboard() {
  const [period, setPeriod] = useState("monthly"); // daily | weekly | monthly

  // Read localStorage once (refresh page to re-read)
  const allTxs = useMemo(() => loadTransactions(), []);
  const filtered = useMemo(
    () => filterByPeriod(allTxs, period),
    [allTxs, period]
  );

  const totalAllTime = useMemo(() => sumTotal(allTxs), [allTxs]);
  const totalPeriod = useMemo(() => sumTotal(filtered), [filtered]);

  const top5 = useMemo(() => {
    const qtyList = groupQty(filtered, (t) => t.productName).sort(
      (a, b) => b.qty - a.qty
    );
    return qtyList.slice(0, 5);
  }, [filtered]);

  const byProduct = useMemo(() => {
    return groupSum(filtered, (t) => t.productName).sort(
      (a, b) => b.value - a.value
    );
  }, [filtered]);

  const lineData = useMemo(() => lineByDate(filtered), [filtered]);

  const pieData = useMemo(() => {
    return groupSum(filtered, (t) => t.category).sort(
      (a, b) => b.value - a.value
    );
  }, [filtered]);

  // Color palette for Pie slices + Line
  const COLORS = ["#4f46e5", "#16a34a", "#f59e0b", "#ef4444", "#06b6d4", "#a855f7"];

  return (
    <div className="grid" style={{ gap: 16 }}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <h2 style={{ marginTop: 0 }}>Dashboard</h2>
          <p className="muted">Summary + Line chart + Pie chart from localStorage.</p>
        </div>

        <div className="field">
          <label>Period</label>
          <select value={period} onChange={(e) => setPeriod(e.target.value)}>
            <option value="daily">Daily (last 1 day)</option>
            <option value="weekly">Weekly (last 7 days)</option>
            <option value="monthly">Monthly (last 30 days)</option>
          </select>
        </div>
      </div>

      <div className="grid cards">
        <div className="card">
          <div className="muted">Total Sales (All time)</div>
          <div style={{ fontSize: 22, fontWeight: 900 }}>฿{totalAllTime}</div>
        </div>
        <div className="card">
          <div className="muted">Total Sales (Selected period)</div>
          <div style={{ fontSize: 22, fontWeight: 900 }}>฿{totalPeriod}</div>
        </div>
        <div className="card">
          <div className="muted">Transactions (period)</div>
          <div style={{ fontSize: 22, fontWeight: 900 }}>{filtered.length}</div>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Line Chart: Sales Trend</h3>
          <p className="muted">Total sales grouped by date.</p>

          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer>
              <LineChart data={lineData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="total"
                  stroke={COLORS[0]}
                  strokeWidth={3}
                  dot
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <p className="muted" style={{ marginBottom: 0 }}>
            Tip: Add sales on different dates to see a real trend line.
          </p>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>Pie Chart: Sales by Category</h3>
          <p className="muted">Sales share by category.</p>

          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={90}
                  label
                >
                  {pieData.map((entry, index) => (
                    <Cell
                      key={`cell-${entry.name}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Top 5 Selling Items (by quantity)</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
              </tr>
            </thead>
            <tbody>
              {top5.length === 0 ? (
                <tr>
                  <td colSpan="2" className="muted">
                    No data yet. Add sales in Journal.
                  </td>
                </tr>
              ) : (
                top5.map((x) => (
                  <tr key={x.name}>
                    <td>{x.name}</td>
                    <td>{x.qty}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>Sales by Product (revenue)</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {byProduct.length === 0 ? (
                <tr>
                  <td colSpan="2" className="muted">
                    No data yet.
                  </td>
                </tr>
              ) : (
                byProduct.slice(0, 10).map((x) => (
                  <tr key={x.name}>
                    <td>{x.name}</td>
                    <td>฿{x.value}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          <p className="muted">Showing top 10 by revenue.</p>
        </div>
      </div>

      <div className="card">
        <p className="muted" style={{ margin: 0 }}>
          Note: Dashboard reads localStorage at page load. If you add new sales,
          refresh to see updates.
        </p>
      </div>
    </div>
  );
}
