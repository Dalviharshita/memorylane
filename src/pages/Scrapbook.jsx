import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Toast from "../components/Toast";
import ConfirmModal from "../components/ConfirmModal";
import { loadMemories, saveMemories, exportMemories, importMemories } from "../utils/memoryStore";
import "../styles/Scrapbook.css";

const SORT_OPTIONS = [
  { value: "favorite", label: "faves first ⭐" },
  { value: "newest",   label: "newest first" },
  { value: "oldest",   label: "oldest first" },
  { value: "name",     label: "title A–Z" },
];

const CARD_TILTS  = [-2.5, 1.8, -1.2, 2.2, -1.8, 1.2, -2, 1.5];
const TAPE_COLORS = [
  "repeating-linear-gradient(90deg,#ff2d78 0 8px,#c0005a 8px 16px)",
  "repeating-linear-gradient(90deg,#ffde59 0 8px,#e6b800 8px 16px)",
  "repeating-linear-gradient(90deg,#00e5ff 0 8px,#009ab8 8px 16px)",
  "repeating-linear-gradient(90deg,#39ff14 0 8px,#00cc0d 8px 16px)",
  "repeating-linear-gradient(90deg,#bf5fff 0 8px,#8800cc 8px 16px)",
];

const getPostmark = (dateStr) => {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return null;
  return {
    day: d.getDate(),
    month: d.toLocaleDateString(undefined, { month: "short" }).toUpperCase(),
  };
};

const PHOTO_PLACEHOLDERS = ["🏖️", "🎂", "🎶", "🌸", "🎉", "💜", "🌈", "🎠"];

function Scrapbook() {
  const [memories, setMemories]         = useState([]);
  const [searchTerm, setSearchTerm]     = useState("");
  const [filterMode, setFilterMode]     = useState("all");
  const [sortBy, setSortBy]             = useState("favorite");
  const [editingId, setEditingId]       = useState(null);
  const [editedMemory, setEditedMemory] = useState({});
  const [toast, setToast]               = useState(null);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);

  useEffect(() => { setMemories(loadMemories()); }, []);

  const persist = (updated) => { setMemories(updated); saveMemories(updated); };

  const toggleFavorite = (id) => {
    const updated = memories.map((m) => m.id === id ? { ...m, favorite: !m.favorite } : m);
    persist(updated);
    const target = updated.find((m) => m.id === id);
    setToast({ type: "success", message: target.favorite ? "added to faves!! ⭐" : "removed from faves" });
  };

  const confirmDelete = () => {
    persist(memories.filter((m) => m.id !== pendingDeleteId));
    setPendingDeleteId(null);
    setToast({ type: "success", message: "memory deleted 🗑️" });
  };

  const startEditing  = (m) => { setEditingId(m.id); setEditedMemory(m); };
  const cancelEditing = () => { setEditingId(null); setEditedMemory({}); };

  const handleEditImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setEditedMemory((prev) => ({ ...prev, image: reader.result }));
    reader.readAsDataURL(file);
  };

  const saveEdit = () => {
    if (!editedMemory.memoryTitle?.trim() || !editedMemory.description?.trim()) {
      setToast({ type: "error", message: "title and memory can't be empty!" });
      return;
    }
    persist(memories.map((m) => m.id === editingId ? editedMemory : m));
    setEditingId(null);
    setToast({ type: "success", message: "memory updated!! 💖" });
  };

  const handleExport = () => {
    const result = exportMemories();
    if (result.ok) setToast({ type: "success", message: `backup downloaded — ${result.count} ${result.count === 1 ? "memory" : "memories"} ⬇️` });
    else setToast({ type: "error", message: "export failed, try again!" });
  };

  const handleImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = "";
    const result = await importMemories(file);
    if (result.ok) {
      setMemories(loadMemories());
      setToast({ type: "success", message: result.added > 0 ? `restored ${result.added} ${result.added === 1 ? "memory" : "memories"}!` : "all memories already exist!" });
    } else {
      setToast({ type: "error", message: result.error });
    }
  };

  const filteredMemories = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return memories
      .filter((m) => {
        const matchSearch =
          m.memoryTitle?.toLowerCase().includes(term) ||
          m.friendName?.toLowerCase().includes(term) ||
          m.location?.toLowerCase().includes(term);
        const matchFav = filterMode === "all" || m.favorite;
        return matchSearch && matchFav;
      })
      .sort((a, b) => {
        if (sortBy === "favorite") {
          if (a.favorite && !b.favorite) return -1;
          if (!a.favorite && b.favorite) return 1;
          return new Date(b.date) - new Date(a.date);
        }
        if (sortBy === "newest") return new Date(b.date) - new Date(a.date);
        if (sortBy === "oldest") return new Date(a.date) - new Date(b.date);
        if (sortBy === "name")   return (a.memoryTitle || "").localeCompare(b.memoryTitle || "");
        return 0;
      });
  }, [memories, searchTerm, filterMode, sortBy]);

  const favoriteCount = memories.filter((m) => m.favorite).length;
  const locationCount = new Set(memories.map((m) => m.location).filter(Boolean)).size;
  const friendCount   = new Set(memories.map((m) => m.friendName).filter(Boolean)).size;

  return (
    <>
      <Navbar />

      <div className="scrapbook-container">

        {/* Header */}
        <header className="scrapbook-header">
          <div className="header-deco" style={{ top: "30px", left: "40px", transform: "rotate(-10deg)" }}>⭐</div>
          <div className="header-deco" style={{ top: "20px", right: "60px", transform: "rotate(12deg)" }}>💖</div>
          <h1>My Scrapbook 📖</h1>
          <p className="scrapbook-sub">every memory deserves a place to stay ✨</p>
        </header>

        {memories.length > 0 && (
          <>
            {/* Stats */}
            <div className="stats-row">
              <div className="stat-chip chip-pink">
                <span className="stat-val">{memories.length}</span>
                <span className="stat-lbl">memories</span>
              </div>
              <div className="stat-chip chip-yellow">
                <span className="stat-val">{favoriteCount}</span>
                <span className="stat-lbl">faves ⭐</span>
              </div>
              <div className="stat-chip chip-lime">
                <span className="stat-val">{locationCount}</span>
                <span className="stat-lbl">places 📍</span>
              </div>
              <div className="stat-chip chip-cyan">
                <span className="stat-val">{friendCount}</span>
                <span className="stat-lbl">friends 👯</span>
              </div>
            </div>

            {/* Backup bar */}
            <div className="backup-bar">
              <button className="bk-btn bk-exp" onClick={handleExport}>⬇️ download backup</button>
              <label className="bk-btn bk-imp">
                ⬆️ restore backup
                <input type="file" accept="application/json" onChange={handleImport} hidden />
              </label>
            </div>

            {/* Controls */}
            <div className="controls">
              <div className="search-box">
                <span className="search-icon">🔍</span>
                <input
                  type="text"
                  placeholder="search by title, friend or place..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="filter-row">
                <div className="seg" role="group" aria-label="Filter memories">
                  <button
                    className={`seg-btn ${filterMode === "all" ? "active" : ""}`}
                    aria-pressed={filterMode === "all"}
                    onClick={() => setFilterMode("all")}
                  >all</button>
                  <button
                    className={`seg-btn ${filterMode === "favorites" ? "active" : ""}`}
                    aria-pressed={filterMode === "favorites"}
                    onClick={() => setFilterMode("favorites")}
                  >faves ⭐</button>
                </div>

                <div className="sort-wrap">
                  <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} aria-label="Sort memories">
                    {SORT_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <p className="memory-count">showing {filteredMemories.length} of {memories.length} memories 💫</p>
          </>
        )}

        {/* Empty states */}
        {memories.length === 0 ? (
          <div className="empty-state">
            <div className="empty-emoji">📭</div>
            <h2>no memories yet!</h2>
            <p>your scrapbook is waiting for its first story 🌟</p>
            <Link to="/create" className="empty-cta">add your first memory ✨</Link>
          </div>
        ) : filteredMemories.length === 0 ? (
          <div className="empty-state">
            <div className="empty-emoji">🔍</div>
            <h2>nothing matches!</h2>
            <p>try a different name, place, or filter</p>
            <button className="empty-cta" onClick={() => { setSearchTerm(""); setFilterMode("all"); }}>
              clear filters
            </button>
          </div>
        ) : (
          /* Memory wall */
          <div className="memory-wall">
            {filteredMemories.map((memory, i) => {
              const isEditing  = editingId === memory.id;
              const postmark   = !isEditing ? getPostmark(memory.date) : null;
              const tilt       = CARD_TILTS[i % CARD_TILTS.length];
              const tape       = TAPE_COLORS[i % TAPE_COLORS.length];
              const placeholder = PHOTO_PLACEHOLDERS[i % PHOTO_PLACEHOLDERS.length];

              return (
                <article
                  className="mem-card"
                  key={memory.id}
                  style={{ "--r": `${tilt}deg` }}
                >
                  {/* washi tape */}
                  <div className="card-tape" style={{ background: tape }} aria-hidden="true" />

                  {/* favourite star */}
                  <button
                    className={`fav-star ${memory.favorite ? "active" : ""}`}
                    onClick={() => toggleFavorite(memory.id)}
                    aria-pressed={memory.favorite}
                    aria-label={memory.favorite ? "Remove from faves" : "Add to faves"}
                  >
                    {memory.favorite ? "⭐" : "☆"}
                  </button>

                  {isEditing ? (
                    /* ── Edit mode ── */
                    <div className="card-edit">
                      <div className="edit-photo-row">
                        {editedMemory.image
                          ? <img src={editedMemory.image} alt="" className="edit-photo-preview" />
                          : <div className="edit-photo-placeholder">🖼️</div>
                        }
                        <label className="file-upload-btn">
                          change photo
                          <input type="file" accept="image/*" onChange={handleEditImage} hidden />
                        </label>
                      </div>

                      <div className="edit-field">
                        <label className="edit-label">title</label>
                        <input className="edit-input" type="text"
                          value={editedMemory.memoryTitle || ""}
                          onChange={(e) => setEditedMemory({ ...editedMemory, memoryTitle: e.target.value })} />
                      </div>

                      <div className="edit-field-row">
                        <div className="edit-field">
                          <label className="edit-label">friend</label>
                          <input className="edit-input" type="text"
                            value={editedMemory.friendName || ""}
                            onChange={(e) => setEditedMemory({ ...editedMemory, friendName: e.target.value })} />
                        </div>
                        <div className="edit-field">
                          <label className="edit-label">date</label>
                          <input className="edit-input" type="date"
                            value={editedMemory.date || ""}
                            onChange={(e) => setEditedMemory({ ...editedMemory, date: e.target.value })} />
                        </div>
                      </div>

                      <div className="edit-field">
                        <label className="edit-label">location</label>
                        <input className="edit-input" type="text"
                          value={editedMemory.location || ""}
                          onChange={(e) => setEditedMemory({ ...editedMemory, location: e.target.value })} />
                      </div>

                      <div className="edit-field">
                        <label className="edit-label">memory</label>
                        <textarea className="edit-textarea"
                          value={editedMemory.description || ""}
                          onChange={(e) => setEditedMemory({ ...editedMemory, description: e.target.value })} />
                      </div>

                      <div className="edit-actions">
                        <button className="act-btn act-save" onClick={saveEdit}>💾 save</button>
                        <button className="act-btn act-cancel" onClick={cancelEditing}>✕ cancel</button>
                      </div>
                    </div>
                  ) : (
                    /* ── View mode ── */
                    <>
                      <Link to={`/memory/${memory.id}`} className="card-photo-link">
                        <div className="card-photo-wrap">
                          {memory.image
                            ? <img src={memory.image} alt={memory.memoryTitle} className="card-photo" />
                            : <div className="card-photo-placeholder">{placeholder}</div>
                          }
                          {postmark && (
                            <div className="postmark" aria-hidden="true">
                              <span className="pm-day">{postmark.day}</span>
                              <span className="pm-mo">{postmark.month}</span>
                            </div>
                          )}
                        </div>
                      </Link>

                      <div className="card-body">
                        <Link to={`/memory/${memory.id}`} className="card-title-link">
                          <div className="card-title">{memory.memoryTitle}</div>
                        </Link>

                        <div className="card-meta">
                          {memory.friendName && (
                            <span className="meta-tag meta-friend">👯 {memory.friendName}</span>
                          )}
                          {memory.location && (
                            <span className="meta-tag meta-place">📍 {memory.location}</span>
                          )}
                        </div>

                        <p className="card-desc">{memory.description}</p>

                        <div className="card-actions">
                          <button className="act-btn act-edit" onClick={() => startEditing(memory)}>✏️ edit</button>
                          <button className="act-btn act-del"  onClick={() => setPendingDeleteId(memory.id)}>🗑️ delete</button>
                        </div>
                      </div>
                    </>
                  )}
                </article>
              );
            })}
          </div>
        )}

        <Link to="/create" className="float-btn">✏️ new memory</Link>
      </div>

      <Toast toast={toast} onClose={() => setToast(null)} />
      <ConfirmModal
        open={pendingDeleteId !== null}
        title="delete this memory?"
        message="this can't be undone! 😬"
        confirmLabel="delete"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setPendingDeleteId(null)}
      />
    </>
  );
}

export default Scrapbook;
