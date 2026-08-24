/**
 * YouTube No Shorts - Popup Script
 *
 * Handles the popup UI for enabling/disabling the extension.
 */

// Elements
const extensionToggle = document.getElementById("extensionToggle");
const statusDot = document.getElementById("statusDot");
const statusText = document.getElementById("statusText");

/**
 * Update the UI to reflect current state
 */
function updateUI(enabled) {
    extensionToggle.checked = enabled;

    if (enabled) {
        statusDot.classList.remove("disabled");
        statusText.classList.remove("disabled");
        statusText.textContent = "Active";
    } else {
        statusDot.classList.add("disabled");
        statusText.classList.add("disabled");
        statusText.textContent = "Disabled";
    }
}

/**
 * Load the current state from storage
 */
function loadState() {
    chrome.storage.local.get(["youtubeNoShortsEnabled"], (result) => {
        const enabled = result.youtubeNoShortsEnabled !== false; // Default: enabled
        updateUI(enabled);
    });
}

/**
 * Handle toggle change
 */
extensionToggle.addEventListener("change", (e) => {
    const enabled = e.target.checked;
    chrome.storage.local.set({ youtubeNoShortsEnabled: enabled }, () => {
        updateUI(enabled);
    });
});

// Initialize UI on popup open
loadState();
