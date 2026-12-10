import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { STATUS_VALUES } from "../../constants/mediaOptions";
import "./LibraryHome.css";

const ACTIONS = [
  {
    to: "/library/browse",
    title: "Browse library",
    text: "Search and filter what you own",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="11" cy="11" r="6.5" />
        <path d="M16 16l5 5" />
      </svg>
    ),
  },
  {
    to: "/add-item",
    title: "Add an item",
    text: "Catalog a book, film, or game",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 5v14M5 12h14" />
      </svg>
    ),
  },
  {
    to: "/library/browse?groupBy=status",
    title: "View by status",
    text: "Wishlist, in progress, finished",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 6l1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17M11 6h9M11 12h9M11 18h9" />
      </svg>
    ),
  },
];

function LibraryHome() {
  const [items, setItems] = useState(null);
  const [firstName, setFirstName] = useState("");

  useEffect(() => {
    fetch("/api/media")
      .then((res) => (res.ok ? res.json() : []))
      .then(setItems)
      .catch(() => setItems([]));
    fetch("/api/me")
      .then((res) => (res.ok ? res.json() : {}))
      .then((me) => setFirstName(me.firstName || ""))
      .catch(() => {});
  }, []);

  const stats = [
    { label: "Total items", value: items ? items.length : "–" },
    ...STATUS_VALUES.map((st) => ({
      label: st,
      value: items ? items.filter((i) => i.status === st).length : "–",
    })),
  ];

  return (
    <main className="library-home">
      <div className="library-home-panel">
        {firstName && (
          <p className="library-home-welcome">Welcome back, {firstName}!</p>
        )}
        <h1>Your library</h1>
        <p className="library-home-sub">
          Every book, film, and game you own: cataloged, searchable, and never
          lost to memory again.
        </p>
        <div className="library-home-stats">
          {stats.map((st) => (
            <div className="library-home-stat" key={st.label}>
              <span className="library-home-stat-value">{st.value}</span>
              <span className="library-home-stat-label">{st.label}</span>
            </div>
          ))}
        </div>
        <h2 className="library-home-heading">What would you like to do?</h2>
        <div className="library-home-cards">
          {ACTIONS.map((a) => (
            <Link to={a.to} className="library-home-card" key={a.title}>
              <span className="library-home-icon">{a.icon}</span>
              <span className="library-home-card-title">{a.title}</span>
              <span className="library-home-card-text">{a.text}</span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}

export default LibraryHome;
