import { apiFetch } from "./api";

export function getMemberDashboard(memberId) {
  return apiFetch(`/members/${encodeURIComponent(memberId)}/dashboard`);
}

export function getTrainerDashboard(trainerId) {
  return apiFetch(`/trainers/${encodeURIComponent(trainerId)}/dashboard`);
}

export const dashboardService = {
  getMemberDashboard,
  getTrainerDashboard,
};
