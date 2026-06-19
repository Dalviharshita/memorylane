import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Toast from "../components/Toast";
import ConfirmModal from "../components/ConfirmModal";
import { loadMemories, saveMemories } from "../utils/memoryStore";
import "../styles/MemoryDetail.css";

/* ── Icons ── */

const IconArrowLeft = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
);

const IconPin = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 21s-7-6.2-7-11.4A7 7 0 0119 9.6C19 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.2" />
  </svg>
);

const IconUser = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="3.3" />
    <path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6" />
  </svg>
);

const IconCalendar = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
);

const IconStar = ({ filled, size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
    <path d="M12 3.5l2.6 5.6 6.1.6-4.6 4.2 1.3 6-5.4-3.1-5.4 3.1 1.3-6-4.6-4.2 6.1-.6z" />
  </svg>
);

const IconPencil = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16.5 3.5l4 4L7 21l-4.5.5L3 17z" />
  </svg>
);

const IconTrash = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 7h16M9 7V4.8c0-.7.6-1.3 1.3-1.3h3.4c.7 0 1.3.6 1.3 1.3V7M6 7l1 12.5c.05.85.75 1.5 1.6 1.5h6.8c.85 0 1.55-.65 1.6-1.5L18 7" />
  </svg>
);

const IconCheck = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 12.5l5 5L20 6" />
  </svg>
);

const IconX = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
    <path d="M5 5l14 14M19 5L5 19" />
  </svg>
);

const IconFrame = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="14" rx="1.5" />
    <circle cx="8.3" cy="9" r="1.3" />
    <path d="M3 15.5l5-4.5 4 3.3 4-3.8 5 4" />
  </svg>
);

const TODAY = new Date().toISOString().split("T")[0];

function MemoryDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [memory, setMemory] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [edited, setEdited] = useState({});
  const [toast, setToast] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    const memories = loadMemories();
    const found = memories.find((m) => m.id === id);
    if (found) {
      setMemory(found);
    } else {
      setNotFound(true);
    }
  }, [id]);

  /* ── Helpers ── */

  const persistUpdate = (updated) => {
    const all = loadMemories();
    const next = all.map((m) => (m.id === id ? updated : m));
    saveMemories(next);
    setMemory(updated);
  };

  const toggleFavorite = () => {
    const updated = { ...memory, favorite: !memory.favorite };
    persistUpdate(updated);
    setToast({
      type: "success",
      message: updated.favorite ? "Added to favourites" : "Removed from favourites",
    });
  };

  const startEditing = () => {
    setEdited(memory);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setEdited({});
  };

  const saveEdits = () => {
    if (!edited.memoryTitle?.trim() || !edited.description?.trim()) {
      setToast({ type: "error", message: "Title and memory can't be empty" });
      return;
    }
    persistUpdate(edited);
    setIsEditing(false);
    setToast({ type: "success", message: "Memory updated" });
  };

  const handleEditImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setEdited((prev) => ({ ...prev, image: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleDelete = () => {
    const all = loadMemories();
    saveMemories(all.filter((m) => m.id !== id));
    navigate("/scrapbook", { replace: true });
  };

  /* ── Not found ── */

  if (notFound) {
    return (
      <>
        <Navbar />
        <div className="detail-page">
          <div className="detail-not-found">
            <div className="detail-nf-icon"><IconFrame size={28} /></div>
            <h2>Memory not found</h2>
            <p>It may have been deleted or the link is incorrect.</p>
            <Link to="/scrapbook" className="detail-back-link">
              <IconArrowLeft size={13} /> Back to scrapbook
            </Link>
          </div>
        </div>
      </>
    );
  }

  if (!memory) return null;

  const formattedDate = memory.date
    ? new Date(memory.date).toLocaleDateString(undefined, {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;

  /* ── Render ── */

  return (
    <>
      <Navbar />

      <div className="detail-page">

        {/* Back nav */}
        <Link to="/scrapbook" className="detail-back-link">
          <IconArrowLeft size={13} /> Back to scrapbook
        </Link>

        <article className="detail-card">

          {isEditing ? (
            /* ────── Edit mode ────── */
            <div className="detail-edit">
              <h2 className="detail-edit-heading">Edit memory</h2>

              {/* Photo */}
              <div className="detail-edit-photo-row">
                {edited.image ? (
                  <img src={edited.image} alt="" className="detail-edit-thumb" />
                ) : (
                  <div className="detail-edit-thumb-placeholder"><IconFrame size={20} /></div>
                )}
                <label className="file-upload-btn">
                  Change photo
                  <input type="file" accept="image/*" onChange={handleEditImage} hidden />
                </label>
              </div>

              <div className="detail-edit-field">
                <label className="detail-edit-label">Title</label>
                <input
                  className="detail-edit-input"
                  type="text"
                  value={edited.memoryTitle || ""}
                  onChange={(e) => setEdited({ ...edited, memoryTitle: e.target.value })}
                />
              </div>

              <div className="detail-edit-row">
                <div className="detail-edit-field">
                  <label className="detail-edit-label">Friend</label>
                  <input
                    className="detail-edit-input"
                    type="text"
                    value={edited.friendName || ""}
                    onChange={(e) => setEdited({ ...edited, friendName: e.target.value })}
                  />
                </div>
                <div className="detail-edit-field">
                  <label className="detail-edit-label">Date</label>
                  <input
                    className="detail-edit-input"
                    type="date"
                    value={edited.date || ""}
                    max={TODAY}
                    onChange={(e) => setEdited({ ...edited, date: e.target.value })}
                  />
                </div>
              </div>

              <div className="detail-edit-field">
                <label className="detail-edit-label">Location</label>
                <input
                  className="detail-edit-input"
                  type="text"
                  value={edited.location || ""}
                  onChange={(e) => setEdited({ ...edited, location: e.target.value })}
                />
              </div>

              <div className="detail-edit-field">
                <label className="detail-edit-label">Memory</label>
                <textarea
                  className="detail-edit-textarea"
                  value={edited.description || ""}
                  onChange={(e) => setEdited({ ...edited, description: e.target.value })}
                />
              </div>

              <div className="detail-btn-group">
                <button className="btn-solid" onClick={saveEdits}>
                  <IconCheck size={13} /> Save
                </button>
                <button className="btn-ghost" onClick={cancelEditing}>
                  <IconX size={13} /> Cancel
                </button>
              </div>
            </div>

          ) : (
            /* ────── View mode ────── */
            <>
              {/* Photo */}
              {memory.image ? (
                <div className="detail-photo-wrap">
                  <img src={memory.image} alt={memory.memoryTitle} className="detail-photo" />
                </div>
              ) : (
                <div className="detail-photo-placeholder">
                  <IconFrame size={36} />
                </div>
              )}

              {/* Body */}
              <div className="detail-body">

                {/* Header row */}
                <div className="detail-header-row">
                  <h1 className="detail-title">{memory.memoryTitle}</h1>
                  <button
                    className={`detail-fav-btn ${memory.favorite ? "is-favorite" : ""}`}
                    onClick={toggleFavorite}
                    aria-pressed={memory.favorite}
                    aria-label={memory.favorite ? "Remove from favourites" : "Add to favourites"}
                  >
                    <IconStar filled={memory.favorite} size={15} />
                    {memory.favorite ? "Favourited" : "Add to favourites"}
                  </button>
                </div>

                {/* Meta */}
                <div className="detail-meta">
                  {memory.friendName && (
                    <span className="detail-meta-item">
                      <IconUser size={13} /> {memory.friendName}
                    </span>
                  )}
                  {formattedDate && (
                    <span className="detail-meta-item">
                      <IconCalendar size={13} /> {formattedDate}
                    </span>
                  )}
                  {memory.location && (
                    <span className="detail-meta-item">
                      <IconPin size={13} /> {memory.location}
                    </span>
                  )}
                </div>

                {/* Divider */}
                <div className="detail-rule" />

                {/* Full description */}
                <p className="detail-description">{memory.description}</p>

                {/* Actions */}
                <div className="detail-actions">
                  <button className="btn-outline-sm" onClick={startEditing}>
                    <IconPencil size={13} /> Edit
                  </button>
                  <button className="btn-outline-sm btn-danger-sm" onClick={() => setConfirmDelete(true)}>
                    <IconTrash size={13} /> Delete
                  </button>
                </div>

              </div>
            </>
          )}

        </article>
      </div>

      <Toast toast={toast} onClose={() => setToast(null)} />

      <ConfirmModal
        open={confirmDelete}
        title="Delete this memory?"
        message="This can't be undone."
        confirmLabel="Delete"
        danger
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  );
}

export default MemoryDetail;
