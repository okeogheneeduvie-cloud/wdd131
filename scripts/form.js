const products = [
    {
        id: "fc-1888",
        name: "flux capacitor",
        averagerating: 4.5
    },
    {
        id: "fc-2050",
        name: "power laces",
        averagerating: 4.7
    },
    {
        id: "fs-1987",
        name: "time circuits",
        averagerating: 3.5
    },
    {
        id: "ac-2000",
        name: "low voltage reactor",
        averagerating: 3.9
    },
    {
        id: "jj-1969",
        name: "warp equalizer",
        averagerating: 5.0
    }
];

function toTitleCase(str) {
    return str.replace(/\b\w/g, (char) => char.toUpperCase());
}

function populateProductOptions() {
    const productSelect = document.getElementById("productName");
    if (!productSelect) return;

    products.forEach((product) => {
        const option = document.createElement("option");
        option.value = product.id;
        option.textContent = toTitleCase(product.name);
        productSelect.appendChild(option);
    });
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
    populateProductOptions();
    setFooterDates();
});