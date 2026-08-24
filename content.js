/**
 * YouTube No Shorts Content Script
 *
 * This extension removes YouTube Shorts from the YouTube interface while preserving
 * normal YouTube video functionality. It uses multiple defensive detection methods
 * to identify Shorts across YouTube's dynamic single-page application.
 *
 * KEY STRATEGIES:
 * 1. Multiple detection methods - don't rely on a single CSS selector
 * 2. MutationObserver for dynamic content detection
 * 3. URL change detection for SPA navigation
 * 4. Link interception to prevent Shorts navigation
 * 5. Debouncing to avoid performance issues
 */

// ============================================================================
// CONFIGURATION & DEBUG
// ============================================================================

const DEBUG = false;

function log(...args) {
    if (DEBUG) console.log("[YouTube No Shorts]", ...args);
}

// ============================================================================
// SHORTS DETECTION CONFIGURATION
// ============================================================================
// This section contains all selectors and signatures used to identify Shorts.
// Update these if YouTube's DOM structure changes.

const SHORTS_CONFIG = {
    // Selectors that reliably identify Shorts containers
    shortsContainerSelectors: [
        // Shorts shelf on homepage (primary detection)
        'ytd-rich-shelf-renderer[aria-label*="Shorts"]',
        'ytd-rich-shelf-renderer[title*="Shorts",]',

        // Shorts grid/shelf without aria-label but with known structure
        'ytd-rich-shelf-renderer:has(> #contents > ytd-video-renderer[style*="aspect-ratio"])',

        // Shorts section on subscription page
        'ytd-section-list-renderer:has([aria-label*="Shorts"])',

        // Shorts reel shelf (search, history, etc.)
        "ytd-reel-shelf-renderer",
    ],

    // Selectors for individual Shorts videos within containers
    shortsItemSelectors: [
        // Video renderer inside Shorts context (tall aspect ratio)
        'ytd-video-renderer[style*="aspect-ratio: 9/16"]',
        'ytd-video-renderer[style*="aspect-ratio: 405/720"]',

        // Rich item renderer for Shorts
        'ytd-rich-item-renderer:has(a[href^="/shorts/"])',
        "ytd-reel-shelf-renderer",
    ],

    // Link and navigation selectors
    shortsLinkSelectors: ['a[href^="/shorts/"]', '[href*="/shorts/"]'],

    // Navigation items in sidebar/menu
    navigationShortsSelectors: [
        'yt-formatted-string[content="Shorts"]',
        'a[title="Shorts"]',
        '[aria-label="Shorts"]',
    ],

    // CSS classes that indicate Shorts content
    shortsClassIndicators: ["shorts", "yt-shorts"],
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Check if element is a Shorts link based on href
 */
function isShortsLink(element) {
    if (!element) return false;

    const href = element.href || element.getAttribute("href") || "";
    return /\/shorts\//.test(href);
}

/**
 * Check if element is part of a Shorts container
 */
function isInShortsContainer(element) {
    if (!element) return false;

    // Check parent chain for known Shorts containers
    let current = element;
    for (let i = 0; i < 20; i++) {
        if (!current || current === document.body) break;

        const tagName = current.tagName?.toLowerCase() || "";
        const classList = current.classList
            ? Array.from(current.classList)
            : [];

        // Check for Shorts-related aria-label or title
        const ariaLabel = current.getAttribute("aria-label") || "";
        const title = current.getAttribute("title") || "";

        if (ariaLabel.includes("Shorts") || title.includes("Shorts")) {
            return true;
        }

        // Check for height:width ratio suggesting vertical video
        const style = current.getAttribute("style") || "";
        if (
            style.includes("aspect-ratio") &&
            (style.includes("9/16") ||
                style.includes("405/720") ||
                style.includes("0.562")) // 9/16 = 0.5625
        ) {
            return true;
        }

        current = current.parentElement;
    }

    return false;
}

/**
 * Check if element is a Shorts element (video renderer in Shorts context)
 */
function isShortsElement(element) {
    if (!element) return false;

    const tagName = element.tagName?.toLowerCase() || "";

    // Check if it's a video renderer with Shorts-specific styling
    if (tagName === "ytd-video-renderer") {
        const style = element.getAttribute("style") || "";
        if (
            style.includes("aspect-ratio") &&
            (style.includes("9/16") || style.includes("405/720"))
        ) {
            return true;
        }

        // Check if parent is a Shorts container
        if (isInShortsContainer(element)) {
            return true;
        }
    }

    // Check for rich-item-renderer containing Shorts links
    if (tagName === "ytd-rich-item-renderer") {
        const shortsLink = element.querySelector('a[href^="/shorts/"]');
        if (shortsLink) {
            return true;
        }
    }

    // Check for compact video renderer in Shorts context
    if (
        tagName === "ytd-compact-video-renderer" &&
        isInShortsContainer(element)
    ) {
        return true;
    }

    return false;
}

/**
 * Check if an element is a Shorts shelf/container
 */
function isShortsShelf(element) {
    if (!element) return false;

    const tagName = element.tagName?.toLowerCase() || "";
    const ariaLabel = element.getAttribute("aria-label") || "";
    const title = element.getAttribute("title") || "";

    if (ariaLabel.includes("Shorts") || title.includes("Shorts")) {
        return true;
    }

    // Check if it's a reel-shelf-renderer (Shorts section in search, history, etc.)
    if (tagName === "ytd-reel-shelf-renderer") {
        return true;
    }

    // Check if it's a rich-shelf-renderer with Shorts content
    if (tagName === "ytd-rich-shelf-renderer") {
        // Check for Shorts-specific indicators in children
        const children = element.querySelectorAll(
            '[style*="aspect-ratio: 9/16"], [style*="405/720"]',
        );
        if (children.length > 0) {
            return true;
        }
    }

    return false;
}

/**
 * Safely remove an element
 */
function removeElement(element) {
    if (!element || !element.parentElement) return;
    try {
        element.remove();
        log("Removed Shorts element:", element.tagName);
    } catch (e) {
        log("Failed to remove element:", e);
    }
}

/**
 * Hide an element
 */
function hideElement(element) {
    if (!element) return;
    try {
        element.style.display = "none";
        log("Hidden Shorts element:", element.tagName);
    } catch (e) {
        log("Failed to hide element:", e);
    }
}

/**
 * Debounce function to prevent excessive calls
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Debounce function for processing elements (trailing edge only)
 */
function throttle(func, limit) {
    let inThrottle;
    return function (...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => (inThrottle = false), limit);
        }
    };
}

// ============================================================================
// MAIN PROCESSING FUNCTIONS
// ============================================================================

/**
 * Process entire page to remove/hide all Shorts
 */
function processPage() {
    if (!isExtensionEnabled()) return;

    log("Processing page for Shorts...");

    // 1. Remove entire Shorts shelves/sections
    const shortsContainers = document.querySelectorAll(
        "ytd-rich-shelf-renderer",
    );

    shortsContainers.forEach((container) => {
        if (isShortsShelf(container)) {
            removeElement(container);
            log("Removed Shorts shelf");
            return;
        }
    });

    // 2. Remove individual Shorts video renderers
    const videoRenderers = document.querySelectorAll("ytd-video-renderer");
    videoRenderers.forEach((renderer) => {
        if (isShortsElement(renderer)) {
            removeElement(renderer);
            return;
        }
    });

    // 3. Remove rich-item-renderers containing Shorts
    const richItems = document.querySelectorAll("ytd-rich-item-renderer");
    richItems.forEach((item) => {
        if (item.querySelector('a[href^="/shorts/"]')) {
            removeElement(item);
            log("Removed Shorts rich item");
            return;
        }
    });

    // 4. Hide/remove Shorts navigation items
    const navItems = document.querySelectorAll(
        'a[href^="/shorts"]',
        'a[title*="Shorts"]',
    );
    navItems.forEach((item) => {
        if (isShortsLink(item)) {
            removeElement(item);
            log("Removed Shorts navigation link");
        }
    });
}

/**
 * Process a single element and its children
 */
function processElement(element) {
    if (!isExtensionEnabled() || !element) return;

    // Check if this element itself is Shorts
    if (isShortsShelf(element)) {
        removeElement(element);
        return;
    }

    if (isShortsElement(element)) {
        removeElement(element);
        return;
    }

    // Check if this is a Shorts link
    if (isShortsLink(element)) {
        const parent = element.closest(
            "ytd-rich-item-renderer, ytd-video-renderer, ytd-compact-video-renderer",
        );
        if (parent && isShortsElement(parent)) {
            removeElement(parent);
            return;
        }
    }

    // Process children
    const children = element.querySelectorAll(
        'ytd-rich-shelf-renderer, ytd-video-renderer, ytd-rich-item-renderer, a[href^="/shorts/"]',
    );

    children.forEach((child) => {
        if (isShortsShelf(child) || isShortsElement(child)) {
            removeElement(child);
        }
    });
}

// ============================================================================
// EXTENSION STATE MANAGEMENT
// ============================================================================

let extensionEnabled = true;

async function loadExtensionState() {
    return new Promise((resolve) => {
        chrome.storage.local.get(["youtubeNoShortsEnabled"], (result) => {
            extensionEnabled = result.youtubeNoShortsEnabled !== false; // Default: true
            log("Extension state loaded:", extensionEnabled);
            resolve(extensionEnabled);
        });
    });
}

function isExtensionEnabled() {
    return extensionEnabled;
}

function setExtensionEnabled(enabled) {
    extensionEnabled = enabled;
    chrome.storage.local.set({ youtubeNoShortsEnabled: enabled });
    log("Extension state changed:", enabled);

    if (enabled) {
        processPage();
    }
}

// Listen for state changes from popup
chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === "local" && changes.youtubeNoShortsEnabled) {
        setExtensionEnabled(changes.youtubeNoShortsEnabled.newValue);
    }
});

// ============================================================================
// URL CHANGE DETECTION (for SPA navigation)
// ============================================================================

let lastUrl = location.href;

function detectUrlChange() {
    if (lastUrl !== location.href) {
        lastUrl = location.href;
        log("URL changed to:", lastUrl);

        // Delay processing to allow YouTube to render new content
        setTimeout(() => {
            processPage();
        }, 500);
    }
}

// Check for URL changes frequently
const urlCheckInterval = setInterval(detectUrlChange, 500);

// ============================================================================
// LINK INTERCEPTION
// ============================================================================

/**
 * Prevent navigation to Shorts player
 */
function preventShortsNavigation(event) {
    if (!isExtensionEnabled()) return;

    const link = event.target.closest("a");
    if (!link) return;

    if (isShortsLink(link)) {
        log("Blocked Shorts navigation to:", link.href);
        event.preventDefault();
        event.stopPropagation();

        // Redirect to YouTube home
        history.pushState(null, "", "https://www.youtube.com/");
        setTimeout(() => {
            window.location.href = "https://www.youtube.com/";
        }, 100);

        return false;
    }
}

// Capture clicks in capture phase
document.addEventListener("click", preventShortsNavigation, true);

// ============================================================================
// NAVIGATION BLOCKING (prevent direct /shorts/... entry)
// ============================================================================

/**
 * Redirect if user navigates to /shorts/VIDEO_ID
 */
function checkAndRedirectShortsUrl() {
    const path = window.location.pathname;

    if (path.startsWith("/shorts/")) {
        log("Detected direct Shorts URL:", path);
        window.location.replace("https://www.youtube.com/");
        return true;
    }

    return false;
}

// Check on page load
if (checkAndRedirectShortsUrl()) {
    // Don't set up listeners if we're redirecting
} else {
    // ========================================================================
    // MUTATION OBSERVER (for dynamic content)
    // ========================================================================

    const debouncedProcessPage = debounce(processPage, 300);

    const mutationObserver = new MutationObserver((mutations) => {
        if (!isExtensionEnabled()) return;

        let needsProcessing = false;

        for (const mutation of mutations) {
            // Check if any added nodes are Shorts
            if (mutation.addedNodes.length > 0) {
                for (const node of mutation.addedNodes) {
                    if (node.nodeType === Node.ELEMENT_NODE) {
                        if (isShortsShelf(node) || isShortsElement(node)) {
                            needsProcessing = true;
                            break;
                        }

                        // Check if node contains Shorts
                        if (node.querySelector) {
                            if (
                                node.querySelector(
                                    'ytd-rich-shelf-renderer, a[href^="/shorts/"]',
                                )
                            ) {
                                needsProcessing = true;
                                break;
                            }
                        }
                    }
                }
            }

            if (needsProcessing) break;
        }

        if (needsProcessing) {
            log("Mutation detected - processing for Shorts");
            debouncedProcessPage();
        }
    });

    // Start observing mutations
    mutationObserver.observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: false,
        characterData: false,
    });

    log("MutationObserver started");
}

// ============================================================================
// INITIALIZATION
// ============================================================================

async function initialize() {
    await loadExtensionState();

    // Check for direct Shorts URL entry
    if (checkAndRedirectShortsUrl()) {
        return;
    }

    // Initial page processing
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => {
            processPage();
        });
    } else {
        processPage();
    }

    // Process again after YouTube finishes initial render
    setTimeout(() => {
        processPage();
    }, 1000);

    log("YouTube No Shorts extension initialized");
}

// Start the extension
initialize();

// ============================================================================
// DEBUGGING HELPERS
// ============================================================================

if (DEBUG) {
    // Expose debugging functions to console
    window.youtubeNoShortsDebug = {
        isShortsElement,
        isShortsLink,
        isShortsShelf,
        isInShortsContainer,
        processPage,
        setEnabled: setExtensionEnabled,
        isEnabled: isExtensionEnabled,
    };

    console.log(
        "[YouTube No Shorts] Debug functions available at window.youtubeNoShortsDebug",
    );
}
