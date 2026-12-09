import { apiFetch } from "./api";

export const memberService = {
  getMembership(memberId) {
    return apiFetch(`/members/${encodeURIComponent(memberId)}/membership`);
  },
  submitPayment(memberId, payload) {
    return apiFetch(`/members/${encodeURIComponent(memberId)}/payments`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  getTrainer(memberId) {
    return apiFetch(`/members/${encodeURIComponent(memberId)}/trainer`);
  },
  getWorkoutPlan(memberId) {
    return apiFetch(`/members/${encodeURIComponent(memberId)}/workout-plan`);
  },
  requestReschedule(memberId, payload) {
    return apiFetch(`/members/${encodeURIComponent(memberId)}/reschedules`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  getWorkoutLogs(memberId) {
    return apiFetch(`/members/${encodeURIComponent(memberId)}/workout-logs`);
  },
  getProgress(memberId) {
    return apiFetch(`/members/${encodeURIComponent(memberId)}/progress`);
  },
  getProfile(memberId) {
    return apiFetch(`/members/${encodeURIComponent(memberId)}/profile`);
  },
  updateProfile(memberId, payload) {
    return apiFetch(`/members/${encodeURIComponent(memberId)}/profile`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },
  changePassword(memberId, payload) {
    return apiFetch(`/members/${encodeURIComponent(memberId)}/password`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },
};
