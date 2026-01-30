import { NavLink, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard.jsx";
import SalesJournal from "./pages/SalesJournal.jsx";

export default function App() {
  return (
    <div className="app">
      <header className="topbar">
        <div>
          <h1 className="title">Cafe POS</h1>
          <p className="subtitle">React + localStorage + Line & Pie Charts</p>
        </div>

        <nav className="nav">
          <NavLink
            to="/"
            end
            className={({ isActive }) => (isActive ? "link active" : "link")}
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/journal"
            className={({ isActive }) => (isActive ? "link active" : "link")}
          >
            Sales Journal
          </NavLink>
        </nav>
      </header>

      <main className="container">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/journal" element={<SalesJournal />} />
        </Routes>
      </main>
    </div>
  );
}
