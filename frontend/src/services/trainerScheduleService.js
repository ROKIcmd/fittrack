// frontend/src/services/trainerScheduleService.js
import { apiFetch } from "./api";

export async function getSchedule(trainerId, weekStart) {
    return apiFetch(`/trainers/${encodeURIComponent(trainerId)}/schedule?weekStart=${encodeURIComponent(weekStart)}`);
}

export async function startSession(sessionId) {
    return apiFetch(`/sessions/${encodeURIComponent(sessionId)}/start`, { method: "POST" });
}

export async function completeSession(sessionId) {
    return apiFetch(`/sessions/${encodeURIComponent(sessionId)}/complete`, { method: "POST" });
}

export async function markNoShow(sessionId) {
    return apiFetch(`/sessions/${encodeURIComponent(sessionId)}/no-show`, { method: "POST" });
}