const STORAGE_KEY = "productReviewCount";

function updateReviewCounter() {
    const countElement = document.getElementById("reviewCount");
    const params = new URLSearchParams(window.location.search);

    let reviewCount = Number(localStorage.getItem(STORAGE_KEY)) || 0;

    // Increment only when arriving via a valid form submission query string
    if (params.has("productName") && params.has("rating") && params.has("installDate")) {
        reviewCount += 1;
        localStorage.setItem(STORAGE_KEY, String(reviewCount));
    }

    if (countElement) {
        countElement.textContent = reviewCount;
    }
}

function setFooterDates() {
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
    updateReviewCounter();
    setFooterDates();
});