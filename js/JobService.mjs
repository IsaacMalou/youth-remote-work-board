const REMOTIVE_URL = "https://remotive.com/api/remote-jobs";
const ARBEITNOW_URL = "https://www.arbeitnow.com/api/job-board-api";
// Normalize job data from Remotive API
function normalizeRemotiveJob(job) {
    return {
        id: `remotive-${job.id}`,
        source: "Remotive",
        title: job.title || "Untitled Role",
        company: job.company_name || "Unknown Company",
        category: job.category || "General",
        jobType: job.job_type || "remote",
        location: job.candidate_required_location || "Worldwide",
        salary: job.salary || "Not specified",
        publishedAt: job.publication_date || "",
        description: job.description || "",
        url: job.url || "#"
    };
}
// Normalize job data from Arbeitnow API
function normalizeArbeitnowJob(job, index) {
    return {
        id: `arbeitnow-${job.slug || index}`,
        source: "Arbeitnow",
        title: job.title || "Untitled Role",
        company: job.company_name || "Unknown Company",
        category: (job.tags && job.tags[0]) || "General",
        jobType: (job.job_types && job.job_types[0]) || "remote",
        location: job.location || (job.remote ? "Remote" : "Location varies"),
        salary: "Not specified",
        publishedAt: job.created_at
            ? new Date(job.created_at * 1000).toISOString().slice(0, 10)
            : "",
        description: job.description || "",
        url: job.url || "#"
    };
}
// Fetch and normalize job listings from both APIs
export async function fetchAllJobs() {
    const results = await Promise.allSettled([
        fetch(REMOTIVE_URL).then((res) => {
            if (!res.ok) throw new Error(`Remotive HTTP ${res.status}`);
            return res.json();
        }),
        fetch(ARBEITNOW_URL).then((res) => {
            if (!res.ok) throw new Error(`Arbeitnow HTTP ${res.status}`);
            return res.json();
        })
    ]);
// Process results and normalize job data
    const jobs = [];
    const errors = [];

    if (results[0].status === "fulfilled" && Array.isArray(results[0].value.jobs)) {
        jobs.push(...results[0].value.jobs.map(normalizeRemotiveJob));
    } else {
        errors.push("Remotive API unavailable");
    }

    if (results[1].status === "fulfilled" && Array.isArray(results[1].value.data)) {
        jobs.push(...results[1].value.data.map(normalizeArbeitnowJob));
    } else {
        errors.push("Arbeitnow API unavailable");
    }

    if (jobs.length === 0) {
        throw new Error("Unable to load job listings from external APIs right now.");
    }

    return { jobs, errors };
}