// src/lib/garden-storage.js
// "Mon jardin" : plantes suivies + rappels d'arrosage, en localStorage.
// Chaque entrée : { id, plantId, name, image, addedAt, intervalDays, lastWatered }

const KEY = "verdora_garden_v1";

function safeRead() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function safeWrite(list) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
    // Notifie les autres composants (même onglet)
    window.dispatchEvent(new Event("verdora-garden-change"));
  } catch {
    /* quota plein ou storage bloqué : on ignore silencieusement */
  }
}

export function getGarden() {
  return safeRead();
}

export function addToGarden({ plantId, name, image, imageUrl, intervalDays = 7 }) {
  const list = safeRead();
  if (list.some((e) => e.plantId === plantId)) return list; // pas de doublon
  const entry = {
    id: `${plantId}-${Date.now()}`,
    plantId,
    name,
    image: image || null,
    imageUrl: imageUrl || null,
    addedAt: Date.now(),
    intervalDays,
    lastWatered: Date.now(),
  };
  const next = [...list, entry];
  safeWrite(next);
  return next;
}

export function removeFromGarden(id) {
  const next = safeRead().filter((e) => e.id !== id);
  safeWrite(next);
  return next;
}

export function markWatered(id) {
  const next = safeRead().map((e) =>
    e.id === id ? { ...e, lastWatered: Date.now() } : e
  );
  safeWrite(next);
  return next;
}

export function setInterval(id, intervalDays) {
  const next = safeRead().map((e) =>
    e.id === id ? { ...e, intervalDays } : e
  );
  safeWrite(next);
  return next;
}

export function isInGarden(plantId) {
  return safeRead().some((e) => e.plantId === plantId);
}

// ── Calcul d'échéance ──
// Retourne { dueInDays, status } : status = "overdue" | "today" | "soon" | "ok"
export function getWateringStatus(entry, now = Date.now()) {
  const dayMs = 86_400_000;
  const nextDue = entry.lastWatered + entry.intervalDays * dayMs;
  const dueInDays = Math.ceil((nextDue - now) / dayMs);
  let status = "ok";
  if (dueInDays < 0) status = "overdue";
  else if (dueInDays === 0) status = "today";
  else if (dueInDays <= 1) status = "soon";
  return { dueInDays, status };
}