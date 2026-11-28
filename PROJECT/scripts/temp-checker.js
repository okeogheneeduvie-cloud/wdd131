document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector("#temp-checker-form");
    const input = document.querySelector("#temp-input");
    const resultBox = document.querySelector("#temp-result");

    if (!form || !input || !resultBox) {
        return;
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const rawValue = input.value.trim();
        const temp = Number(rawValue);

        resultBox.classList.remove("result-neutral", "result-safe", "result-danger");

        if (rawValue === "" || Number.isNaN(temp)) {
            resultBox.textContent = "Please enter a valid numeric temperature in °C.";
            resultBox.classList.add("result-neutral");
            return;
        }

        if (temp <= 0) {
            resultBox.textContent = `${temp}°C — Frozen / Deep Chill Zone: Suitable for frozen storage; verify packaging seal and freezer stability.`;
            resultBox.classList.add("result-safe");
        } else if (temp <= 4) {
            resultBox.textContent = `${temp}°C — Safe Refrigeration Zone (≤ 4°C): Keeps perishable foods cold and slows bacterial growth.`;
            resultBox.classList.add("result-safe");
        } else if (temp <= 60) {
            resultBox.textContent = `${temp}°C — Temperature Danger Zone (5°C–60°C): Bacterial growth can accelerate. Chill rapidly or discard if held too long.`;
            resultBox.classList.add("result-danger");
        } else {
            resultBox.textContent = `${temp}°C — Hot-Holding / Cooking Zone (> 60°C): Above the 5°C–60°C danger zone; keep hot foods properly held or cool safely.`;
            resultBox.classList.add("result-safe");
        }
    });
});