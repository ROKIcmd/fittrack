const API_BASE = "http://localhost:8080/api/members";

async function request(path, options = {}) {
    let res;
    try {
        res = await fetch(`${API_BASE}${path}`, {
            headers: { "Content-Type": "application/json", ...options.headers },
            ...options,
        });
    } catch {
        throw new Error("Can't reach the server. Is the backend running on port 8080?");
    }
    const text = await res.text();
    let data = null;
    if (text) {
        try { data = JSON.parse(text); } catch { /* ignore */ }
    }
    if (!res.ok) {
        throw new Error(data?.error || `Request failed (${res.status})`);
    }
    return data;
}

export const memberService = {
    getMembership(memberId) {
        return request(`/${encodeURIComponent(memberId)}/membership`);
    },
    submitPayment(memberId, payload) {
        return request(`/${encodeURIComponent(memberId)}/payments`, {
            method: "POST",
            body: JSON.stringify(payload),
        });
    },
    getTrainer(memberId) {
        return request(`/${encodeURIComponent(memberId)}/trainer`);
    },
    getWorkoutPlan(memberId) {
        return request(`/${encodeURIComponent(memberId)}/workout-plan`);
    },
    requestReschedule(memberId, payload) {
        return request(`/${encodeURIComponent(memberId)}/reschedules`, {
            method: "POST",
            body: JSON.stringify(payload),
        });
    },
    getWorkoutLogs(memberId) {
        return request(`/${encodeURIComponent(memberId)}/workout-logs`);
    },
    getProgress(memberId) {
        return request(`/${encodeURIComponent(memberId)}/progress`);
    },
    getProfile(memberId) {
        return request(`/${encodeURIComponent(memberId)}/profile`);
    },
    updateProfile(memberId, payload) {
        return request(`/${encodeURIComponent(memberId)}/profile`, {
            method: "PUT",
            body: JSON.stringify(payload),
        });
    },
    changePassword(memberId, payload) {
        return request(`/${encodeURIComponent(memberId)}/password`, {
            method: "PUT",
            body: JSON.stringify(payload),
        });
    },
};