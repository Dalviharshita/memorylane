// Shared helpers for reading/writing memories to localStorage.
// Centralizing this fixes a real bug from the original app: Scrapbook.jsx
// used to delete/edit by array *index*, which silently pointed at the wrong
// memory whenever a search or filter was active. Every memory now gets a
// stable id, so actions always target the right item.

const STORAGE_KEY = "memories";
const BACKUP_VERSION = 1;

export function generateId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function loadMemories() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];

    // Backfill ids for memories saved before this update existed.
    let needsResave = false;
    const withIds = parsed.map((memory) => {
      if (!memory.id) {
        needsResave = true;
        return { ...memory, id: generateId() };
      }
      return memory;
    });

    if (needsResave) {
      saveMemories(withIds);
    }

    return withIds;
  } catch (error) {
    console.error("Failed to load memories from localStorage:", error);
    return [];
  }
}

export function saveMemories(memories) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memories));
    return true;
  } catch (error) {
    console.error("Failed to save memories to localStorage:", error);
    return false;
  }
}

/**
 * Serialises all memories to a JSON file and triggers a browser download.
 * The file includes a version field and export timestamp so we can handle
 * format changes in future imports.
 */
export function exportMemories() {
  try {
    const memories = loadMemories();

    const backup = {
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      count: memories.length,
      memories,
    };

    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const date = new Date().toISOString().split("T")[0];
    a.href = url;
    a.download = `memorylane-backup-${date}.json`;
    a.click();
    URL.revokeObjectURL(url);

    return { ok: true, count: memories.length };
  } catch (error) {
    console.error("Failed to export memories:", error);
    return { ok: false, error };
  }
}

/**
 * Reads a backup JSON file chosen by the user, validates it, then merges
 * imported memories with existing ones (skipping duplicates by id).
 *
 * @param {File} file — the File object from an <input type="file"> element
 * @returns {Promise<{ ok: boolean, added: number, skipped: number, error?: string }>}
 */
export function importMemories(file) {
  return new Promise((resolve) => {
    if (!file || file.type !== "application/json") {
      resolve({ ok: false, error: "Please choose a valid .json backup file." });
      return;
    }

    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result);

        // Basic shape validation
        if (!parsed.memories || !Array.isArray(parsed.memories)) {
          resolve({ ok: false, error: "This file doesn't look like a MemoryLane backup." });
          return;
        }

        const incoming = parsed.memories;
        const existing = loadMemories();
        const existingIds = new Set(existing.map((m) => m.id));

        // Merge: keep all existing, append only new ones
        const toAdd = incoming.filter(
          (m) => m.id && !existingIds.has(m.id)
        );

        saveMemories([...existing, ...toAdd]);

        resolve({
          ok: true,
          added: toAdd.length,
          skipped: incoming.length - toAdd.length,
        });
      } catch {
        resolve({ ok: false, error: "Couldn't read the file. It may be corrupted." });
      }
    };

    reader.onerror = () => {
      resolve({ ok: false, error: "Failed to read the file." });
    };

    reader.readAsText(file);
  });
}
