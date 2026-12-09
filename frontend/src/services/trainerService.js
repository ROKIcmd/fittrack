// frontend/src/services/trainerService.js
import { apiFetch } from "./api";

export const DEMO_TRAINER_ID = "T-TEST-001";

export const trainerService = {
    getWorkoutPlans(trainerId = DEMO_TRAINER_ID) {
        return apiFetch(`/trainers/${encodeURIComponent(trainerId)}/workout-plans`);
    },
    saveWorkoutPlan(trainerId = DEMO_TRAINER_ID, payload) {
        return apiFetch(`/trainers/${encodeURIComponent(trainerId)}/workout-plans`, {
            method: "POST",
            body: JSON.stringify(payload),
        });
    },
    getDietPlans(trainerId = DEMO_TRAINER_ID) {
        return apiFetch(`/trainers/${encodeURIComponent(trainerId)}/diet-plans`);
    },
    saveDietPlan(trainerId = DEMO_TRAINER_ID, payload) {
        return apiFetch(`/trainers/${encodeURIComponent(trainerId)}/diet-plans`, {
            method: "POST",
            body: JSON.stringify(payload),
        });
    },
    getReschedules(trainerId = DEMO_TRAINER_ID) {
        return apiFetch(`/trainers/${encodeURIComponent(trainerId)}/reschedules`);
    },
    respondReschedule(trainerId = DEMO_TRAINER_ID, requestId, payload) {
        return apiFetch(`/trainers/${encodeURIComponent(trainerId)}/reschedules/${encodeURIComponent(requestId)}/respond`, {
            method: "POST",
            body: JSON.stringify(payload),
        });
    },
    getBodyMetrics(trainerId = DEMO_TRAINER_ID) {
        return apiFetch(`/trainers/${encodeURIComponent(trainerId)}/body-metrics`);
    },
    saveBodyMetric(trainerId = DEMO_TRAINER_ID, memberId, payload) {
        return apiFetch(`/trainers/${encodeURIComponent(trainerId)}/clients/${encodeURIComponent(memberId)}/metrics`, {
            method: "POST",
            body: JSON.stringify(payload),
        });
    },
};