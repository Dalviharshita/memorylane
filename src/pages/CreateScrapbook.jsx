import { useState } from "react";
import Navbar from "../components/Navbar";
import Toast from "../components/Toast";
import { loadMemories, saveMemories, generateId } from "../utils/memoryStore";
import "../styles/CreateScrapbook.css";

const TODAY = new Date().toISOString().split("T")[0];
const DESCRIPTION_LIMIT = 500;

function CreateScrapbook() {
  const [friendName, setFriendName]   = useState("");
  const [memoryTitle, setMemoryTitle] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage]             = useState("");
  const [date, setDate]               = useState("");
  const [location, setLocation]       = useState("");
  const [vibes, setVibes]             = useState("");
  const [favorite, setFavorite]       = useState(false);
  const [errors, setErrors]           = useState({});
  const [toast, setToast]             = useState(null);

  const validate = () => {
    const e = {};
    if (!friendName.trim())   e.friendName   = "Who was this with?";
    if (!memoryTitle.trim())  e.memoryTitle  = "Give this memory a title!";
    if (!description.trim())  e.description  = "Tell the story!";
    if (!date)                e.date         = "Pick a date!";
    if (!location.trim())     e.location     = "Where did it happen?";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const resetForm = () => {
    setFriendName(""); setMemoryTitle(""); setDescription("");
    setImage(""); setDate(""); setLocation(""); setVibes("");
    setFavorite(false); setErrors({});
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) {
      setToast({ type: "error", message: "Fill in the highlighted stickies first! 👀" });
      return;
    }
    const newMemory = {
      id: generateId(),
      friendName: friendName.trim(),
      memoryTitle: memoryTitle.trim(),
      description: description.trim(),
      image,
      date,
      location: location.trim(),
      vibes: vibes.trim(),
      favorite,
      createdAt: Date.now(),
    };
    saveMemories([...loadMemories(), newMemory]);
    setToast({ type: "success", message: "Memory saved!! 💖" });
    resetForm();
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setToast({ type: "error", message: "Please choose an image file!" });
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => setImage(reader.result);
    reader.readAsDataURL(file);
  };

  const charFraction = description.length / DESCRIPTION_LIMIT;

  return (
    <>
      <Navbar />

      <div className="create-page">
        <div className="create-wrap">

          <div className="create-header">
            <h1>New Memory ✨</h1>
            <p className="create-subtitle">stick it in, make it yours!</p>
            <div className="header-sticker">🌸</div>
          </div>

          <form className="scrap-page" onSubmit={handleSubmit} noValidate>
            <div className="page-lines" aria-hidden="true" />

            {/* PHOTO */}
            <div className="photo-zone">
              <div className="photo-label">add a photo</div>
              {image ? (
                <div className="photo-preview-wrap">
                  <div className="tape-strip" />
                  <img src={image} alt="Memory preview" className="photo-preview" />
                  <button
                    type="button"
                    className="remove-photo-btn"
                    onClick={() => setImage("")}
                  >
                    ✕ remove
                  </button>
                </div>
              ) : (
                <label className="photo-drop">
                  <input type="file" accept="image/*" onChange={handleImageUpload} hidden />
                  <div className="tape-strip" />
                  <span className="photo-drop-emoji">🖼️</span>
                  <span className="photo-drop-text">click to stick a photo here!</span>
                </label>
              )}
            </div>

            {/* TITLE */}
            <div className={`sticky-title ${errors.memoryTitle ? "has-error" : ""}`}>
              <div className="sticky-pin pin-cyan" />
              <label htmlFor="memoryTitle">✏️ memory title</label>
              <input
                id="memoryTitle"
                type="text"
                placeholder="our best day ever..."
                value={memoryTitle}
                onChange={(e) => setMemoryTitle(e.target.value)}
              />
              {errors.memoryTitle && <span className="sticky-error">{errors.memoryTitle}</span>}
            </div>

            {/* STICKY GRID */}
            <div className="sticky-grid">

              <div className={`sticky sticky-yellow ${errors.friendName ? "has-error" : ""}`}>
                <div className="sticky-pin pin-pink" />
                <label htmlFor="friendName">👯 with who?</label>
                <input
                  id="friendName"
                  type="text"
                  placeholder="bestie's name"
                  value={friendName}
                  onChange={(e) => setFriendName(e.target.value)}
                />
                {errors.friendName && <span className="sticky-error">{errors.friendName}</span>}
              </div>

              <div className={`sticky sticky-green ${errors.date ? "has-error" : ""}`}>
                <div className="sticky-pin pin-cyan" />
                <label htmlFor="date">📅 when?</label>
                <input
                  id="date"
                  type="date"
                  value={date}
                  max={TODAY}
                  onChange={(e) => setDate(e.target.value)}
                />
                {errors.date && <span className="sticky-error">{errors.date}</span>}
              </div>

              <div className={`sticky sticky-orange ${errors.location ? "has-error" : ""}`}>
                <div className="sticky-pin pin-purple" />
                <label htmlFor="location">📍 where?</label>
                <input
                  id="location"
                  type="text"
                  placeholder="Goa, Mumbai..."
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
                {errors.location && <span className="sticky-error">{errors.location}</span>}
              </div>

              <div className="sticky sticky-blue">
                <div className="sticky-pin pin-pink" />
                <label htmlFor="vibes">🌤️ vibes?</label>
                <input
                  id="vibes"
                  type="text"
                  placeholder="chaotic, magical..."
                  value={vibes}
                  onChange={(e) => setVibes(e.target.value)}
                />
              </div>

            </div>

            {/* STORY */}
            <div className={`sticky-full ${errors.description ? "has-error" : ""}`}>
              <label htmlFor="description">💬 tell the story!</label>
              <textarea
                id="description"
                placeholder="what happened? how did it feel? spill everything!! ✨"
                value={description}
                maxLength={DESCRIPTION_LIMIT}
                onChange={(e) => setDescription(e.target.value)}
              />
              <div className={`char-pill ${charFraction > 0.85 ? "near-limit" : ""}`}>
                {description.length}/{DESCRIPTION_LIMIT}
              </div>
              {errors.description && <span className="sticky-error">{errors.description}</span>}
            </div>

            {/* FAVOURITE */}
            <button
              type="button"
              className={`fav-btn ${favorite ? "active" : ""}`}
              onClick={() => setFavorite((f) => !f)}
              aria-pressed={favorite}
            >
              <span className="fav-star">{favorite ? "⭐" : "☆"}</span>
              <span>{favorite ? "marked as fave!! 💛" : "mark as fave?"}</span>
            </button>

            {/* SUBMIT */}
            <button type="submit" className="submit-btn">
              💾 save this memory!
            </button>

            {/* deco */}
            <div className="deco" style={{ top: "12px", right: "16px", transform: "rotate(20deg)" }}>⭐</div>
            <div className="deco" style={{ bottom: "90px", right: "10px", transform: "rotate(-10deg)", fontSize: "1rem" }}>✨</div>
            <div className="deco" style={{ bottom: "150px", right: "14px", transform: "rotate(8deg)", fontSize: "0.9rem" }}>💫</div>
          </form>

        </div>
      </div>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  );
}

export default CreateScrapbook;
