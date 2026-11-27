import { fetchAllJobs } from "./JobService.mjs";
// DOM elements
const jobsGrid = document.querySelector("#jobs-grid");
const resultsCount = document.querySelector("#results-count");
const alertBanner = document.querySelector("#alert-banner");
const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const categoryFilter = document.querySelector("#category-filter");
const typeFilter = document.querySelector("#type-filter");
const worldwideOnly = document.querySelector("#worldwide-only");

let allJobs = [];

function showAlert(message) {
    alertBanner.textContent = message;
    alertBanner.classList.remove("hidden");
}

function clearAlert() {
    alertBanner.textContent = "";
    alertBanner.classList.add("hidden");
}
// Render job listings to the DOM
function renderJobs(jobs) {
    resultsCount.textContent = `${jobs.length} role${jobs.length === 1 ? "" : "s"} found`;

    if (jobs.length === 0) {
        jobsGrid.innerHTML = "<p>No matching remote roles found. Try clearing a filter.</p>";
        return;
    }

    jobsGrid.innerHTML = jobs
        .slice(0, 24)
        .map(
            (job) => `
      <article class="job-card">
        <div>
          <span class="badge-worldwide">${job.location}</span>
          <h3>${job.title}</h3>
          <p><strong>${job.company}</strong> &bull; ${job.source}</p>
        </div>
        <div>
          <p><small>${job.category} &bull; ${job.jobType}</small></p>
          <a class="btn-primary" href="${job.url}" target="_blank" rel="noopener noreferrer">
            View Role
          </a>
        </div>
      </article>
    `
        )
        .join("");
}
// Apply filters based on user input
function applyFilters() {
    const query = searchInput.value.trim().toLowerCase();
    const category = categoryFilter.value;
    const roleType = typeFilter.value;
    const requireWorldwide = worldwideOnly.checked;

    const filtered = allJobs.filter((job) => {
        const matchesQuery =
            !query ||
            job.title.toLowerCase().includes(query) ||
            job.company.toLowerCase().includes(query) ||
            job.category.toLowerCase().includes(query);

        const matchesCategory =
            category === "all" || job.category.toLowerCase().includes(category.toLowerCase());

        const matchesType =
            roleType === "all" || job.jobType.toLowerCase().includes(roleType.toLowerCase());

        const matchesWorldwide =
            !requireWorldwide || job.location.toLowerCase().includes("worldwide");

        return matchesQuery && matchesCategory && matchesType && matchesWorldwide;
    });

    renderJobs(filtered);
}

searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    applyFilters();
});

[categoryFilter, typeFilter, worldwideOnly].forEach((el) => {
    el.addEventListener("change", applyFilters);
});
// Initialize the application
async function init() {
    try {
        clearAlert();
        const { jobs, errors } = await fetchAllJobs();
        allJobs = jobs;
        renderJobs(allJobs);
        if (errors.length > 0) {
            showAlert(`Partial feed notice: ${errors.join(", ")}.`);
        }
    } catch (err) {
        resultsCount.textContent = "0 roles found";
        showAlert(err.message || "Failed to load remote opportunities.");
    }
}

init();