import { useEffect, useState, useRef } from "react";
import { api, API_ORIGIN } from "../api.js";

function formatDay(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
}

function todayInputValue() {
  const d = new Date();
  const offset = d.getTimezoneOffset();
  return new Date(d.getTime() - offset * 60000).toISOString().slice(0, 10);
}

export default function Diary() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedId, setSelectedId] = useState(null); // null = "writing a new entry"
  const [content, setContent] = useState("");
  const [date, setDate] = useState(todayInputValue());
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [existingImageUrl, setExistingImageUrl] = useState(null);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    loadEntries();
  }, []);

  async function loadEntries() {
    setLoading(true);
    try {
      const data = await api.getDiaryEntries();
      setEntries(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function startNewEntry() {
    setSelectedId(null);
    setContent("");
    setDate(todayInputValue());
    setImageFile(null);
    setImagePreview(null);
    setExistingImageUrl(null);
  }

  function openEntry(entry) {
    setSelectedId(entry.id);
    setContent(entry.content);
    setDate(entry.date.slice(0, 10));
    setImageFile(null);
    setImagePreview(null);
    setExistingImageUrl(entry.imageUrl);
  }

  function handleImageChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!content.trim()) return;
    setSaving(true);
    setError("");
    try {
      if (selectedId) {
        const updated = await api.updateDiaryEntry(selectedId, { content, date, image: imageFile });
        setEntries((es) => es.map((en) => (en.id === selectedId ? updated : en)));
      } else {
        const created = await api.createDiaryEntry({ content, date, image: imageFile });
        setEntries((es) => [created, ...es]);
        openEntry(created);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    try {
      await api.deleteDiaryEntry(id);
      setEntries((es) => es.filter((en) => en.id !== id));
      if (selectedId === id) startNewEntry();
    } catch (err) {
      setError(err.message);
    }
  }

  const displayImage = imagePreview || (existingImageUrl ? `${API_ORIGIN}${existingImageUrl}` : null);

  return (
    <div className="book">
      {/* Left page: table of contents / past entries */}
      <div className="book-page book-toc">
        <h2 className="book-heading">My pages</h2>
        <button className="btn-primary btn-block new-entry-btn" onClick={startNewEntry}>
          + New page
        </button>

        {loading ? (
          <p className="empty-state small">Loading pages...</p>
        ) : entries.length === 0 ? (
          <p className="empty-state small">No entries yet — write your first page! 📔</p>
        ) : (
          <ul className="toc-list">
            {entries.map((entry) => (
              <li key={entry.id}>
                <button
                  className={`toc-item ${selectedId === entry.id ? "active" : ""}`}
                  onClick={() => openEntry(entry)}
                >
                  {entry.imageUrl && <span className="toc-thumb-dot" />}
                  <span className="toc-date">{formatDay(entry.date)}</span>
                  <span className="toc-snippet">{entry.content.slice(0, 40)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Right page: the entry being written or viewed */}
      <div className="book-page book-writing">
        {error && <p className="error-text">{error}</p>}

        <form onSubmit={handleSave}>
          <div className="diary-date-row">
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            {selectedId && (
              <button
                type="button"
                className="icon-btn"
                title="Delete this page"
                onClick={() => handleDelete(selectedId)}
              >
                🗑️
              </button>
            )}
          </div>

          <textarea
            className="diary-textarea"
            placeholder="Dear diary... what happened today?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={10}
            required
          />

          <div className="diary-photo-row">
            {displayImage ? (
              <div className="diary-photo-preview">
                <img src={displayImage} alt="Diary attachment" />
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setImageFile(null);
                    setImagePreview(null);
                    setExistingImageUrl(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                >
                  Remove photo
                </button>
              </div>
            ) : (
              <label className="photo-upload-label">
                📷 Add a photo for today
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageChange} hidden />
              </label>
            )}
          </div>

          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? "Saving..." : selectedId ? "Save changes ✨" : "Add to my diary ✨"}
          </button>
        </form>
      </div>
    </div>
  );
}
