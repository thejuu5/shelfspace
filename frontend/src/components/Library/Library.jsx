import { useEffect, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import {
  STATUS_VALUES,
  MEDIA_TYPES,
  statusLabel,
} from "../../constants/mediaOptions";
import { TYPE_ICONS } from "../../constants/typeIcons";
import "./Library.css";

function Library() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [mediaType, setMediaType] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [notice, setNotice] = useState(null);
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const groupByStatus = searchParams.get("groupBy") === "status";

  function fetchItems() {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    if (mediaType) params.set("mediaType", mediaType);
    fetch(`/api/media?${params.toString()}`)
      .then((res) => {
        // The session is kept in server memory, so it is lost when the
        // server restarts. Send the user back to log in instead of crashing.
        if (res.status === 401) {
          navigate("/login");
          return [];
        }
        return res.json();
      })
      .then((data) => {
        setItems(Array.isArray(data) ? data : []);
        setLoaded(true);
      });
  }

  // Switching between Browse and View by status starts with clean filters.
  useEffect(() => {
    setSearch("");
    setStatus("");
    setMediaType("");
  }, [groupByStatus]);

  useEffect(() => {
    fetchItems();
  }, [search, status, mediaType]);

  // An item deleted from the Edit page arrives here so it can be undone.
  useEffect(() => {
    if (location.state?.deleted) {
      setNotice({ type: "deleted", item: location.state.deleted });
      navigate(location.pathname + location.search, {
        replace: true,
        state: null,
      });
    }
  }, []);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(null), 15000);
    return () => clearTimeout(timer);
  }, [notice]);

  async function handleDelete(item) {
    if (
      !window.confirm(
        `Are you sure you want to delete "${item.title}"? Don't worry, you will get a chance to undo this right after.`
      )
    )
      return;
    const res = await fetch(`/api/media/${item._id}`, { method: "DELETE" });
    if (!res.ok) {
      setNotice({
        type: "error",
        text: "Sorry, we could not delete that item. Please try again.",
      });
      return;
    }
    setNotice({ type: "deleted", item });
    fetchItems();
  }

  async function handleUndo() {
    // eslint-disable-next-line no-unused-vars
    const { _id, ownerId, addedDate, ...rest } = notice.item;
    const res = await fetch("/api/media", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(rest),
    });
    if (res.ok) {
      setNotice({ type: "restored", item: notice.item });
      fetchItems();
    } else {
      setNotice({
        type: "error",
        text: "Sorry, we could not restore that item. You can add it again from the Add an item page.",
      });
    }
  }

  function renderCard(item) {
    return (
      <div className="browse-card" key={item._id}>
        <span className="type-card-icon browse-card-icon">
          {TYPE_ICONS[item.mediaType]}
        </span>
        <div className="browse-card-main">
          <p className="browse-card-title">{item.title}</p>
          <p className="browse-card-sub">
            {item.mediaType} · {item.genre}
          </p>
          <div className="browse-card-tags">
            <span className="browse-tag browse-tag-status">
              {statusLabel(item.mediaType, item.status)}
            </span>
            {item.condition && (
              <span className="browse-tag">{item.condition}</span>
            )}
          </div>
        </div>
        <div className="browse-card-actions">
          <Link
            to={`/edit-item/${item._id}`}
            className="browse-update"
            aria-label={`Update ${item.title}`}
          >
            Update
          </Link>
          <button
            type="button"
            className="browse-delete"
            aria-label={`Delete ${item.title}`}
            onClick={() => handleDelete(item)}
          >
            Delete
          </button>
        </div>
      </div>
    );
  }

  const hasFilters = groupByStatus ? status : search || mediaType;

  return (
    <main className="browse-page">
      <Link to="/library" className="back-link">
        ← Back to your library
      </Link>

      <div className="browse-panel">
        <h1>{groupByStatus ? "View by status" : "Browse library"}</h1>
        <p className="browse-sub">
          {groupByStatus
            ? "See your items grouped by where they stand, or pick one status to focus on."
            : "Search by title, or narrow things down by type."}
        </p>

        {!groupByStatus && (
          <>
            <input
              className="browse-search"
              type="search"
              placeholder="Search your library by title"
              aria-label="Search your library by title"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="browse-filter-row">
              <span className="browse-filter-label">Type</span>
              {["", ...MEDIA_TYPES].map((t) => (
                <button
                  key={t || "all"}
                  type="button"
                  className={`browse-chip${mediaType === t ? " active" : ""}`}
                  onClick={() => setMediaType(t)}
                >
                  {t || "All"}
                </button>
              ))}
            </div>
          </>
        )}

        {groupByStatus && (
          <div className="browse-filter-row">
            <span className="browse-filter-label">Status</span>
            {["", ...STATUS_VALUES].map((s) => (
              <button
                key={s || "all"}
                type="button"
                className={`browse-chip${status === s ? " active" : ""}`}
                onClick={() => setStatus(s)}
              >
                {s || "All"}
              </button>
            ))}
          </div>
        )}
      </div>

      {notice && (
        <div
          className={`browse-notice browse-notice-${notice.type}`}
          role="status"
        >
          <p>
            {notice.type === "deleted" && (
              <>
                <strong>&ldquo;{notice.item.title}&rdquo;</strong> was deleted
                successfully. Changed your mind, or clicked by mistake? You can
                bring it back.{" "}
                <button
                  type="button"
                  className="browse-undo"
                  onClick={handleUndo}
                >
                  Undo
                </button>
              </>
            )}
            {notice.type === "restored" && (
              <>
                Good as new! <strong>&ldquo;{notice.item.title}&rdquo;</strong>{" "}
                has been restored to your library.
              </>
            )}
            {notice.type === "error" && notice.text}
          </p>
          <button
            type="button"
            className="browse-dismiss"
            aria-label="Dismiss message"
            onClick={() => setNotice(null)}
          >
            ×
          </button>
        </div>
      )}

      {loaded && (
        <p className="browse-count">
          Showing {items.length} {items.length === 1 ? "item" : "items"}
        </p>
      )}

      {groupByStatus && !status ? (
        STATUS_VALUES.map((st) => {
          const group = items.filter((item) => item.status === st);
          if (group.length === 0) return null;
          return (
            <section key={st} className="browse-group">
              <h2>
                {st} ({group.length})
              </h2>
              <div className="browse-grid">{group.map(renderCard)}</div>
            </section>
          );
        })
      ) : (
        <div className="browse-grid">{items.map(renderCard)}</div>
      )}

      {loaded && items.length === 0 && (
        <p className="browse-empty">
          {hasFilters
            ? "No items match your search. Try a different title or clear a filter."
            : "Your library is empty. Go back to your library and choose Add an item to get started."}
        </p>
      )}
    </main>
  );
}

export default Library;
