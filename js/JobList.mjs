import { isJobSaved } from "./StorageManager.mjs";
// Renders loading skeletons for the job list
export function renderLoadingSkeletons(container, count = 6) {
    container.innerHTML = Array.from({ length: count })
        .map(
            () => `
      <article class="job-card skeleton-card" aria-hidden="true">
        <div class="skeleton-line short"></div>
        <div class="skeleton-line title"></div>
        <div class="skeleton-line"></div>
        <div class="skeleton-line short"></div>
      </article>
    `
        )
        .join("");
}
// Renders the list of jobs into the specified container
export function renderJobsList(container, countEl, jobs) {
    countEl.textContent = `${jobs.length} role${jobs.length === 1 ? "" : "s"} found`;

    if (jobs.length === 0) {
        container.innerHTML = `
      <div class="empty-state">
        <h3>No matching remote roles found</h3>
        <p>Try clearing a filter or searching a broader keyword like "frontend", "design", or "support".</p>
      </div>
    `;
        return;
    }
// Render job cards for each job in the list
    container.innerHTML = jobs
        .slice(0, 24)
        .map((job) => {
            const saved = isJobSaved(job.id);
            const encodedId = encodeURIComponent(job.id);

            return `
        <article class="job-card">
          <div>
            <span class="badge-worldwide">${job.location}</span>
            <h3>${job.title}</h3>
            <p class="job-meta"><strong>${job.company}</strong> &bull; ${job.source}</p>
            <p class="job-tags"><small>${job.category} &bull; ${job.jobType}</small></p>
          </div>
          <div class="card-actions">
            <a class="btn-secondary" data-details-id="${job.id}" href="./details/index.html?id=${encodedId}">
              Details
            </a>
            <button
              type="button"
              class="btn-save ${saved ? "saved" : ""}"
              data-save-id="${job.id}"
            >
              ${saved ? "Saved" : "Save"}
            </button>
          </div>
        </article>
      `;
        })
        .join("");

    container.querySelectorAll("[data-details-id]").forEach((link) => {
        link.addEventListener("click", () => {
            const job = jobs.find((item) => item.id === link.dataset.detailsId);
            if (job) {
                sessionStorage.setItem("yrwb_selected_job", JSON.stringify(job));
            }
        });
    });
}