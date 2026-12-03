const AUDIT_STORAGE_KEY = "safechill_ughelli_logs_v1";
const SAVED_ITEMS_KEY = "safechill_ughelli_saved_v1";
const VVM_STATE_KEY = "safechill_ughelli_vvm_v1";
const CONDITIONING_KEY = "safechill_ughelli_conditioning_v1";
const DAILY_INSPECTION_KEY = "safechill_ughelli_daily_inspection_v1";

const standardsCatalog = [
    {
        id: "ughelli-phc-ilr",
        name: "Ughelli North PHC Ice-Lined Refrigerator (ILR)",
        zone: "vaccine",
        targetRange: "+2°C to +8°C (twice-daily morning & afternoon checks)",
        guidance: "Verify min/max temperature readings at facility cold chain points and keep freeze-sensitive vials away from sub-zero cold spots."
    },
    {
        id: "ughelli-outreach-carrier",
        name: "Outreach Vaccine Carrier (Agbarho, Ewvreni, Orogun, Ogor)",
        zone: "vaccine",
        targetRange: "+2°C to +8°C across outreach sessions",
        guidance: "Condition ice packs until water droplets/slosh appear before loading vaccines for outreach wards; keep carriers shaded."
    },
    {
        id: "ughelli-market-proteins",
        name: "Market Fish, Poultry & Chilled Meat Handling",
        zone: "food-chill",
        targetRange: "0°C to 4°C (or frozen at -18°C or colder)",
        guidance: "Keep perishable fish and meats chilled or frozen with clean ice/insulated containers and prevent raw drip cross-contamination."
    },
    {
        id: "ughelli-frozen-stock",
        name: "Deep Freezer & Frozen Stock Control",
        zone: "food-chill",
        targetRange: "-18°C or colder",
        guidance: "Check door gaskets, avoid refreezing thawed items that warmed above 4°C, and monitor during power fluctuations."
    },
    {
        id: "ughelli-food-hygiene",
        name: "Local Food Processing & Cooling Hygiene",
        zone: "excursion",
        targetRange: "Clean water, sanitized surfaces, rapid cooling & covered holding",
        guidance: "Protect wet-milled and cooked foods from dust, flies, and prolonged danger-zone holding (5°C to 60°C) across Ughelli North."
    },
    {
        id: "ughelli-excursion-quarantine",
        name: "Outage & Excursion Quarantine Workflow",
        zone: "excursion",
        targetRange: "Quarantine & log immediately when outside target band",
        guidance: "Keep doors closed during power cuts, log excursion duration/temperatures, check VVM stage, and perform WHO Shake Test if freezing is suspected."
    }
];

const vvmStages = {
    1: {
        stage: 1,
        title: "Stage 1 — Start Point (Usable)",
        appearance: "Inner square is clearly lighter than the outer reference circle.",
        action: "USE vaccine if unexpired and no freeze exposure occurred.",
        statusClass: "result-safe"
    },
    2: {
        stage: 2,
        title: "Stage 2 — Heat Exposure Advancing (Use First)",
        appearance: "Inner square has darkened slightly, but remains lighter than the outer circle.",
        action: "USE FIRST ahead of Stage 1 stock if unexpired and unfrozen.",
        statusClass: "result-warn"
    },
    3: {
        stage: 3,
        title: "Stage 3 — Discard Point Reached (Do Not Use)",
        appearance: "Inner square matches the color of the outer circle.",
        action: "DO NOT ADMINISTER. Quarantine vial and follow authorized discard rules.",
        statusClass: "result-danger"
    },
    4: {
        stage: 4,
        title: "Stage 4 — Beyond Discard Point (Do Not Use)",
        appearance: "Inner square is darker than the outer circle.",
        action: "DO NOT ADMINISTER. Quarantine immediately and report excursion.",
        statusClass: "result-danger"
    }
};

const shakeTestOutcomes = {
    slower: {
        statusClass: "result-safe",
        heading: "PASS — No Freeze Damage Indicated",
        detail: "The suspect vial settles slower than the frozen control vial. Proceed if within expiry date and VVM Stage 1 or 2."
    },
    "equal-or-faster": {
        statusClass: "result-danger",
        heading: "FAIL — Suspected Freeze Damage (Do Not Use)",
        detail: "The suspect vial settles at the same rate or faster than the control vial. Quarantine affected batch and escalate per cold chain protocol."
    }
};

const conditioningSteps = [
    {
        id: "step-1",
        text: "Remove frozen ice packs from the -20°C freezer and lay them out in a single layer with spacing."
    },
    {
        id: "step-2",
        text: "Condition ice packs at room temperature until liquid water droplets form on the surface."
    },
    {
        id: "step-3",
        text: "Shake each ice pack to confirm liquid water moves freely inside before loading."
    },
    {
        id: "step-4",
        text: "Wipe excess moisture, line the carrier walls, and place a temperature monitor inside."
    },
    {
        id: "step-5",
        text: "Keep freeze-sensitive vaccines shielded from direct ice-pack contact and close the carrier lid securely."
    }
];

const dailyInspectionItems = [
    {
        id: "phc-ilr-temp",
        scope: "phc",
        scopeLabel: "PHC Cold Chain",
        text: "Record morning and afternoon ILR / refrigerator min, max, and current temperatures (+2°C to +8°C) on the temperature chart."
    },
    {
        id: "phc-vvm-freeze-check",
        scope: "phc",
        scopeLabel: "PHC Cold Chain",
        text: "Inspect vaccine vials for VVM Stage 3/4 or expiry, confirm no freeze-sensitive vials sit on cold-spot shelves, and check door seals."
    },
    {
        id: "phc-power-backup",
        scope: "phc",
        scopeLabel: "PHC Cold Chain",
        text: "Verify solar/inverter/generator readiness and confirm conditioned ice packs are available in the freezer for outreach or outages."
    },
    {
        id: "market-chill-ice",
        scope: "market",
        scopeLabel: "Market Food Safety",
        text: "Check that fresh fish, poultry, and chilled meats in stalls are kept on clean ice, in insulated coolers, or at ≤ 4°C (frozen ≤ -18°C)."
    },
    {
        id: "market-cross-contam",
        scope: "market",
        scopeLabel: "Market Food Safety",
        text: "Confirm raw animal proteins are separated from ready-to-eat or cooked foods and elevated off bare ground/drainage."
    },
    {
        id: "market-hygiene-water",
        scope: "market",
        scopeLabel: "Market Food Safety",
        text: "Verify clean water availability, covered food containers, sanitized utensils/surfaces, and proper waste disposal around stalls."
    }
];

function evaluateTemperature(tempValue, stream = "food") {
    if (Number.isNaN(tempValue)) {
        return {
            statusClass: "result-neutral",
            message: `Enter a valid number in degrees Celsius.`
        };
    }

    if (stream === "vaccine") {
        if (tempValue < 2) {
            return {
                statusClass: "result-danger",
                message: `Freeze Risk / Excursion (${tempValue}°C): Below +2°C risks freeze damage. Quarantine and run WHO Shake Test for adjuvanted vaccines.`
            };
        }

        if (tempValue <= 8) {
            return {
                statusClass: "result-safe",
                message: `In Target Band (${tempValue}°C): Within the +2°C to +8°C vaccine cold chain range.`
            };
        }

        return {
            statusClass: "result-danger",
            message: `Heat Excursion (${tempValue}°C): Above +8°C. Record duration, inspect VVM stage, and isolate affected stock.`
        };
    }

    if (tempValue <= 4) {
        return {
            statusClass: "result-safe",
            message: `Safe Chilled / Frozen (${tempValue}°C): At or below 4°C, bacterial growth in perishable foods is slowed.`
        };
    }

    if (tempValue <= 60) {
        return {
            statusClass: "result-danger",
            message: `Danger Zone (${tempValue}°C): Between 5°C and 60°C, bacteria multiply rapidly. Limit exposure and take corrective action.`
        };
    }

    return {
        statusClass: "result-warn",
        message: `Hot Holding (${tempValue}°C): Above 60°C helps restrict bacterial growth during hot holding.`
    };
}

function getStoredArray(key) {
    const raw = localStorage.getItem(key);
    if (!raw) {
        return [];
    }
    try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function saveStoredArray(key, items) {
    localStorage.setItem(key, JSON.stringify(items));
}

function initNavigation() {
    const toggleBtn = document.querySelector(".nav-toggle");
    const nav = document.getElementById("primary-nav");
    if (!toggleBtn || !nav) {
        return;
    }

    toggleBtn.addEventListener("click", () => {
        const expanded = toggleBtn.getAttribute("aria-expanded") === "true";
        const nextExpanded = !expanded;
        toggleBtn.setAttribute("aria-expanded", `${nextExpanded}`);
        nav.classList.toggle("is-open", nextExpanded);
    });
}

function initTempChecker() {
    const form = document.getElementById("temp-checker-form");
    const input = document.getElementById("temp-input");
    const streamSelect = document.getElementById("stream-select");
    const resultBox = document.getElementById("temp-result");

    if (!form || !input || !resultBox) {
        return;
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const numericTemp = parseFloat(input.value);
        const stream = streamSelect ? streamSelect.value : "food";
        const outcome = evaluateTemperature(numericTemp, stream);

        resultBox.className = `result-box ${outcome.statusClass}`;
        resultBox.textContent = outcome.message;
    });
}

function renderDirectory(zoneFilter, savedIds) {
    const container = document.getElementById("storage-directory-list");
    if (!container) {
        return;
    }

    const filtered = zoneFilter === "all"
        ? standardsCatalog
        : standardsCatalog.filter((item) => item.zone === zoneFilter);

    container.innerHTML = filtered
        .map((item) => {
            const isSaved = savedIds.includes(item.id);
            const label = isSaved ? `Bookmarked` : `Bookmark Standard`;
            return `
            <article class="directory-card">
                <h3>${item.name}</h3>
                <p><strong>Target:</strong> ${item.targetRange}</p>
                <p>${item.guidance}</p>
                <button type="button" class="save-btn" data-id="${item.id}">${label}</button>
            </article>`;
        })
        .join("");
}

function initDirectory() {
    const container = document.getElementById("storage-directory-list");
    const filterButtons = document.querySelectorAll(".filter-btn");
    if (!container) {
        return;
    }

    let currentZone = "all";
    let savedIds = getStoredArray(SAVED_ITEMS_KEY);
    renderDirectory(currentZone, savedIds);

    filterButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            currentZone = btn.dataset.zone || "all";
            filterButtons.forEach((b) => b.classList.remove("is-active"));
            btn.classList.add("is-active");
            renderDirectory(currentZone, savedIds);
        });
    });

    container.addEventListener("click", (event) => {
        const target = event.target;
        if (!(target instanceof HTMLElement) || !target.classList.contains("save-btn")) {
            return;
        }
        const itemId = target.dataset.id;
        if (!itemId) {
            return;
        }

        if (savedIds.includes(itemId)) {
            savedIds = savedIds.filter((id) => id !== itemId);
        } else {
            savedIds = [...savedIds, itemId];
        }

        saveStoredArray(SAVED_ITEMS_KEY, savedIds);
        renderDirectory(currentZone, savedIds);
    });
}

function renderVvmDecision(stageNumber, isCompromised) {
    const outputEl = document.getElementById("vvm-decision-output");
    if (!outputEl) {
        return;
    }

    const info = vvmStages[stageNumber] || vvmStages[1];

    if (isCompromised) {
        outputEl.className = `result-box result-danger`;
        outputEl.innerHTML = `
            <strong>DO NOT USE — Expiry or Freeze Override (${info.title})</strong>
            <p>Do not administer expired or freeze-compromised vials even if VVM appears usable. Quarantine stock and verify freeze exposure.</p>`;
        return;
    }

    outputEl.className = `result-box ${info.statusClass}`;
    outputEl.innerHTML = `
        <strong>${info.title}</strong>
        <p>${info.appearance} <strong>Action:</strong> ${info.action}</p>
        <small>VVM measures cumulative heat only and does not detect freezing.</small>`;
}

function initVvmLookup() {
    const cards = document.querySelectorAll(".vvm-stage-card");
    const expiredCheckbox = document.getElementById("vvm-expired-check");
    const outputEl = document.getElementById("vvm-decision-output");

    if (cards.length === 0 || !outputEl) {
        return;
    }

    const savedState = JSON.parse(localStorage.getItem(VVM_STATE_KEY) || `{"stage":1,"compromised":false}`);
    let selectedStage = Number(savedState.stage) || 1;
    let isCompromised = Boolean(savedState.compromised);

    if (expiredCheckbox) {
        expiredCheckbox.checked = isCompromised;
    }

    function syncUi() {
        cards.forEach((card) => {
            const cardStage = Number(card.dataset.stage);
            const active = cardStage === selectedStage;
            card.classList.toggle("is-selected", active);
            card.setAttribute("aria-pressed", `${active}`);
        });

        localStorage.setItem(
            VVM_STATE_KEY,
            JSON.stringify({ stage: selectedStage, compromised: isCompromised })
        );
        renderVvmDecision(selectedStage, isCompromised);
    }

    cards.forEach((card) => {
        card.addEventListener("click", () => {
            selectedStage = Number(card.dataset.stage) || 1;
            syncUi();
        });
    });

    if (expiredCheckbox) {
        expiredCheckbox.addEventListener("change", () => {
            isCompromised = expiredCheckbox.checked;
            syncUi();
        });
    }

    syncUi();
}

function initShakeTest() {
    const buttons = document.querySelectorAll(".shake-btn");
    const outputEl = document.getElementById("shake-test-output");
    if (buttons.length === 0 || !outputEl) {
        return;
    }

    function renderShakeOutcome(key) {
        const result = shakeTestOutcomes[key] || shakeTestOutcomes.slower;
        outputEl.className = `result-box ${result.statusClass}`;
        outputEl.innerHTML = `<strong>${result.heading}:</strong> ${result.detail}`;
    }

    buttons.forEach((btn) => {
        btn.addEventListener("click", () => {
            const key = btn.dataset.outcome || "slower";
            buttons.forEach((b) => b.classList.remove("is-active"));
            btn.classList.add("is-active");
            renderShakeOutcome(key);
        });
    });

    renderShakeOutcome("slower");
}

function initConditioningChecklist() {
    const listEl = document.getElementById("conditioning-checklist");
    const progressEl = document.getElementById("conditioning-progress");
    const resetBtn = document.getElementById("reset-conditioning-btn");

    if (!listEl || !progressEl) {
        return;
    }

    let checkedIds = getStoredArray(CONDITIONING_KEY);

    function renderChecklist() {
        listEl.innerHTML = conditioningSteps
            .map((step) => {
                const isChecked = checkedIds.includes(step.id);
                const checkedAttr = isChecked ? `checked` : ``;
                const doneClass = isChecked ? `is-done` : ``;
                return `
                <label class="check-item ${doneClass}">
                    <input type="checkbox" data-step-id="${step.id}" ${checkedAttr}>
                    <span>${step.text}</span>
                </label>`;
            })
            .join("");

        const completedCount = checkedIds.length;
        const totalCount = conditioningSteps.length;

        if (completedCount === totalCount) {
            progressEl.className = `result-box result-safe`;
            progressEl.textContent = `All ${completedCount} of ${totalCount} conditioning steps complete. Carrier ready for loading (+2°C to +8°C).`;
        } else {
            progressEl.className = `result-box result-neutral`;
            progressEl.textContent = `Completed ${completedCount} of ${totalCount} conditioning steps before loading vaccines.`;
        }
    }

    listEl.addEventListener("change", (event) => {
        const target = event.target;
        if (!(target instanceof HTMLInputElement) || !target.dataset.stepId) {
            return;
        }
        const stepId = target.dataset.stepId;

        if (target.checked && !checkedIds.includes(stepId)) {
            checkedIds = [...checkedIds, stepId];
        } else if (!target.checked) {
            checkedIds = checkedIds.filter((id) => id !== stepId);
        }

        saveStoredArray(CONDITIONING_KEY, checkedIds);
        renderChecklist();
    });

    if (resetBtn) {
        resetBtn.addEventListener("click", () => {
            checkedIds = [];
            saveStoredArray(CONDITIONING_KEY, checkedIds);
            renderChecklist();
        });
    }

    renderChecklist();
}

function initDailyInspectionChecklist() {
    const listEl = document.getElementById("daily-inspection-list");
    const statusEl = document.getElementById("daily-inspection-status");
    const resetBtn = document.getElementById("reset-daily-inspection-btn");
    const filterButtons = document.querySelectorAll(".inspection-filter-btn");

    if (!listEl || !statusEl) {
        return;
    }

    let currentScope = "all";
    let checkedIds = getStoredArray(DAILY_INSPECTION_KEY);

    function renderInspections() {
        const visibleItems = currentScope === "all"
            ? dailyInspectionItems
            : dailyInspectionItems.filter((item) => item.scope === currentScope);

        listEl.innerHTML = visibleItems
            .map((item) => {
                const isChecked = checkedIds.includes(item.id);
                const checkedAttr = isChecked ? `checked` : ``;
                const doneClass = isChecked ? `is-done` : ``;
                return `
                <label class="check-item ${doneClass}">
                    <input type="checkbox" data-inspection-id="${item.id}" ${checkedAttr}>
                    <span>
                        <strong class="scope-tag">${item.scopeLabel}</strong><br>
                        ${item.text}
                    </span>
                </label>`;
            })
            .join("");

        const completedTotal = checkedIds.length;
        const totalItems = dailyInspectionItems.length;

        if (completedTotal === totalItems) {
            statusEl.className = `result-box result-safe`;
            statusEl.textContent = `Daily inspection complete (${completedTotal}/${totalItems} checks verified for Ughelli North LGA).`;
        } else if (completedTotal > 0) {
            statusEl.className = `result-box result-warn`;
            statusEl.textContent = `In progress: ${completedTotal} of ${totalItems} daily PHC and market checks completed.`;
        } else {
            statusEl.className = `result-box result-neutral`;
            statusEl.textContent = `0 of ${totalItems} daily checks completed yet today.`;
        }
    }

    filterButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            currentScope = btn.dataset.inspectionScope || "all";
            filterButtons.forEach((b) => b.classList.remove("is-active"));
            btn.classList.add("is-active");
            renderInspections();
        });
    });

    listEl.addEventListener("change", (event) => {
        const target = event.target;
        if (!(target instanceof HTMLInputElement) || !target.dataset.inspectionId) {
            return;
        }
        const itemId = target.dataset.inspectionId;

        if (target.checked && !checkedIds.includes(itemId)) {
            checkedIds = [...checkedIds, itemId];
        } else if (!target.checked) {
            checkedIds = checkedIds.filter((id) => id !== itemId);
        }

        saveStoredArray(DAILY_INSPECTION_KEY, checkedIds);
        renderInspections();
    });

    if (resetBtn) {
        resetBtn.addEventListener("click", () => {
            checkedIds = [];
            saveStoredArray(DAILY_INSPECTION_KEY, checkedIds);
            renderInspections();
        });
    }

    renderInspections();
}

function renderAuditLogs(logs) {
    const listEl = document.getElementById("audit-log-list");
    if (!listEl) {
        return;
    }

    if (logs.length === 0) {
        listEl.innerHTML = `<article class="zone-card"><p>No excursion or audit entries recorded yet.</p></article>`;
        return;
    }

    listEl.innerHTML = logs
        .map(
            (entry) => `
            <article class="zone-card">
                <h3>${entry.unitName} (${entry.unitTemp}°C)</h3>
                <p><strong>Stream:</strong> ${entry.auditStream} | <strong>Condition:</strong> ${entry.powerStatus} | <strong>Date:</strong> ${entry.loggedAt}</p>
                <p>${entry.auditNotes}</p>
            </article>`
        )
        .join("");
}

function initAuditPage() {
    const form = document.getElementById("audit-form");
    const feedbackEl = document.getElementById("audit-feedback");
    if (!form || !feedbackEl) {
        return;
    }

    renderAuditLogs(getStoredArray(AUDIT_STORAGE_KEY));

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        if (!form.checkValidity()) {
            form.reportValidity();
            feedbackEl.className = `result-box result-warn`;
            feedbackEl.textContent = `Please fill out all required fields before saving.`;
            return;
        }

        const data = new FormData(form);
        const newEntry = {
            auditStream: String(data.get("auditStream")),
            unitName: String(data.get("unitName")).trim(),
            unitTemp: parseFloat(String(data.get("unitTemp"))),
            powerStatus: String(data.get("powerStatus")),
            auditNotes: String(data.get("auditNotes")).trim(),
            loggedAt: new Date().toLocaleDateString()
        };

        const updatedLogs = [newEntry, ...getStoredArray(AUDIT_STORAGE_KEY)];
        saveStoredArray(AUDIT_STORAGE_KEY, updatedLogs);
        renderAuditLogs(updatedLogs);
        form.reset();

        const check = evaluateTemperature(newEntry.unitTemp, newEntry.auditStream);
        feedbackEl.className = `result-box ${check.statusClass}`;
        feedbackEl.textContent = `Logged ${newEntry.unitName}. ${check.message}`;
    });
}

function initFooterYear() {
    const yearEl = document.getElementById("copyright-year");
    if (yearEl) {
        yearEl.textContent = `${new Date().getFullYear()}`;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    initTempChecker();
    initDirectory();
    initVvmLookup();
    initShakeTest();
    initConditioningChecklist();
    initDailyInspectionChecklist();
    initAuditPage();
    initFooterYear();
});