const SAVED_JOBS_KEY = "yrwb_saved_jobs";
const CHECKLIST_KEY = "yrwb_readiness_checklist";
const PREFS_KEY = "yrwb_filter_prefs";

// Retrieves the list of saved jobs from localStorage
export function getSavedJobs() {
    try {
        const raw = localStorage.getItem(SAVED_JOBS_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

export function isJobSaved(jobId) {
    return getSavedJobs().some((item) => item.id === jobId);
}
// Toggles the saved state of a job in localStorage
export function toggleSavedJob(job) {
    const current = getSavedJobs();
    const exists = current.some((item) => item.id === job.id);

    const updated = exists
        ? current.filter((item) => item.id !== job.id)
        : [{ ...job, status: "Saved", savedAt: new Date().toISOString().slice(0, 10) }, ...current];

    localStorage.setItem(SAVED_JOBS_KEY, JSON.stringify(updated));
    return updated;
}
// Updates the status of a saved job in localStorage
export function updateJobStatus(jobId, status) {
    const updated = getSavedJobs().map((item) =>
        item.id === jobId ? { ...item, status } : item
    );
    localStorage.setItem(SAVED_JOBS_KEY, JSON.stringify(updated));
    return updated;
}
// Retrieves the checklist state from localStorage
export function getChecklistState() {
    try {
        const raw = localStorage.getItem(CHECKLIST_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch {
        return {};
    }
}
// Updates a specific checklist item in localStorage
export function setChecklistItem(key, checked) {
    const state = getChecklistState();
    state[key] = checked;
    localStorage.setItem(CHECKLIST_KEY, JSON.stringify(state));
    return state;
}
// Retrieves the saved filter preferences from localStorage
export function getSavedPrefs() {
    try {
        const raw = localStorage.getItem(PREFS_KEY);
        return raw ? JSON.parse(raw) : { query: "", category: "all", roleType: "all", worldwide: false };
    } catch {
        return { query: "", category: "all", roleType: "all", worldwide: false };
    }
}

export function savePrefs(prefs) {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
}