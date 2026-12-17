const STORAGE_KEY = "digica_seen_certificates";
const CHANGE_EVENT = "digica-seen-certificates-change";

function readIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

function writeIds(ids: string[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([...new Set(ids)].sort()),
  );
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function readSeenCertificateIds(): string[] {
  return readIds();
}

export function markCertificateSeen(id: string) {
  if (!id) return;
  writeIds([...readIds(), id]);
}

export function markCertificatesSeen(ids: string[]) {
  const next = ids.filter(Boolean);
  if (next.length === 0) return;
  writeIds([...readIds(), ...next]);
}

export function subscribeSeenCertificates(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => {};
  const go = () => onStoreChange();
  window.addEventListener(CHANGE_EVENT, go);
  window.addEventListener("storage", go);
  return () => {
    window.removeEventListener(CHANGE_EVENT, go);
    window.removeEventListener("storage", go);
  };
}
