import { apiFetch } from "./api";

export function getSchedule(trainerId, weekStart) {
  return apiFetch(
    `/trainers/${encodeURIComponent(trainerId)}/schedule?weekStart=${encodeURIComponent(weekStart)}`,
  );
}

export function startSession(sessionId) {
  return apiFetch(`/sessions/${encodeURIComponent(sessionId)}/start`, { method: "POST" });
}

export function completeSession(sessionId) {
  return apiFetch(`/sessions/${encodeURIComponent(sessionId)}/complete`, { method: "POST" });
}

export function markNoShow(sessionId) {
  return apiFetch(`/sessions/${encodeURIComponent(sessionId)}/no-show`, { method: "POST" });
}
