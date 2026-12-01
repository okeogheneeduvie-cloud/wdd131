const STORAGE_KEY = "reviewCount";

function updateCounter() {
    const countEl = document.getElementById("reviewCount");
    const params = new URLSearchParams(window.location.search);

    let count = Number(localStorage.getItem(STORAGE_KEY)) || 0;

    if (params.has("productName") && params.has("rating") && params.has("installDate")) {
        count += 1;
        localStorage.setItem(STORAGE_KEY, String(count));
    }

    if (countEl) {
        countEl.textContent = count;
    }
}

function populateFooterDates() {
    const yearEl = document.getElementById("currentyear");
    const modifiedEl = document.getElementById("lastModified");

    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }
    if (modifiedEl) {
        modifiedEl.textContent = `Last Modification: ${document.lastModified}`;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    updateCounter();
    populateFooterDates();
});