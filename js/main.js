import { fetchAllJobs } from "./JobService.mjs";
import { renderLoadingSkeletons, renderJobsList } from "./JobList.mjs";
import {
    getSavedJobs,
    toggleSavedJob,
    getChecklistState,
    setChecklistItem,
    getSavedPrefs,
    savePrefs
} from "./StorageManager.mjs";

const jobsGrid = document.querySelector("#jobs-grid");
const resultsCount = document.querySelector("#results-count");
const alertBanner = document.querySelector("#alert-banner");
const savedCountEl = document.querySelector("#saved-count");
const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const categoryFilter = document.querySelector("#category-filter");
const typeFilter = document.querySelector("#type-filter");
const worldwideOnly = document.querySelector("#worldwide-only");
const readinessInputs = document.querySelectorAll("#readiness-list input[type='checkbox']");

let allJobs = [];
let currentFiltered = [];

function showAlert(message) {
    alertBanner.textContent = message;
    alertBanner.classList.remove("hidden");
}

function clearAlert() {
    alertBanner.textContent = "";
    alertBanner.classList.add("hidden");
}

function updateSavedCount() {
    if (savedCountEl) {
        savedCountEl.textContent = String(getSavedJobs().length);
    }
}

function initReadinessChecklist() {
    const savedState = getChecklistState();
    readinessInputs.forEach((checkbox) => {
        const key = checkbox.dataset.check;
        checkbox.checked = Boolean(savedState[key]);
        checkbox.addEventListener("change", () => {
            setChecklistItem(key, checkbox.checked);
        });
    });
}

function restorePreferences() {
    const prefs = getSavedPrefs();
    searchInput.value = prefs.query || "";
    categoryFilter.value = prefs.category || "all";
    typeFilter.value = prefs.roleType || "all";
    worldwideOnly.checked = Boolean(prefs.worldwide);
}

function matchesCategorySmart(jobCategory, selectedCategory) {
    if (selectedCategory === "all") return true;
    const cat = jobCategory.toLowerCase();
    const sel = selectedCategory.toLowerCase();
    if (sel.includes("software")) {
        return cat.includes("software") || cat.includes("dev") || cat.includes("engineer") || cat.includes("web");
    }
    if (sel.includes("customer")) {
        return cat.includes("customer") || cat.includes("support");
    }
    return cat.includes(sel);
}

function matchesRoleTypeSmart(jobType, selectedType) {
    if (selectedType === "all") return true;
    const normalizedJobType = jobType.toLowerCase().replace(/[-_\s]/g, "");
    const normalizedSelected = selectedType.toLowerCase().replace(/[-_\s]/g, "");
    return normalizedJobType.includes(normalizedSelected);
}
// Applies filters based on user input and updates the job list
function applyFilters() {
    const query = searchInput.value.trim().toLowerCase();
    const category = categoryFilter.value;
    const roleType = typeFilter.value;
    const requireWorldwide = worldwideOnly.checked;

    savePrefs({ query: searchInput.value.trim(), category, roleType, worldwide: requireWorldwide });

    currentFiltered = allJobs.filter((job) => {
        const matchesQuery =
            !query ||
            job.title.toLowerCase().includes(query) ||
            job.company.toLowerCase().includes(query) ||
            job.category.toLowerCase().includes(query);

        const matchesCategory = matchesCategorySmart(job.category, category);
        const matchesType = matchesRoleTypeSmart(job.jobType, roleType);
        const matchesWorldwide =
            !requireWorldwide ||
            job.location.toLowerCase().includes("worldwide") ||
            job.location.toLowerCase().includes("anywhere");

        return matchesQuery && matchesCategory && matchesType && matchesWorldwide;
    });

    renderJobsList(jobsGrid, resultsCount, currentFiltered);
}
// Event listener for save buttons on job cards
jobsGrid.addEventListener("click", (event) => {
    const saveBtn = event.target.closest("[data-save-id]");
    if (!saveBtn) return;

    const jobId = saveBtn.dataset.saveId;
    const job = allJobs.find((item) => item.id === jobId);
    if (!job) return;

    toggleSavedJob(job);
    updateSavedCount();
    renderJobsList(jobsGrid, resultsCount, currentFiltered);
});
// Event listener for the search form submission
searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    applyFilters();
});

[categoryFilter, typeFilter, worldwideOnly].forEach((el) => {
    el.addEventListener("change", applyFilters);
});

async function init() {
    updateSavedCount();
    initReadinessChecklist();
    restorePreferences();
    renderLoadingSkeletons(jobsGrid, 6);

    try {
        clearAlert();
        const { jobs, errors } = await fetchAllJobs();
        allJobs = jobs;
        applyFilters();
        if (errors.length > 0) {
            showAlert(`Partial feed notice: ${errors.join(", ")}.`);
        }
    } catch (err) {
        resultsCount.textContent = "0 roles found";
        jobsGrid.innerHTML = "";
        showAlert(err.message || "Failed to load remote opportunities.");
    }
}

init();