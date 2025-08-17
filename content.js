const countedUrls = new Set();

function processUrl(url) {
    // Stop if the extension context is no longer valid
    if (!chrome.runtime?.id) return;

    // Check if it's a reel/short and we haven't counted it yet
    if ((url.includes("/reels/") || url.includes("/shorts/")) && !countedUrls.has(url)) {
        console.log(`ReelCount: Detected and counting new reel: ${url}`);
        countedUrls.add(url);
        chrome.runtime.sendMessage({ action: "incrementReelCount" });
    }
}

// --- A More Robust URL Change Detection Method ---

let lastUrl = location.href;
// Initial check for the page you first land on
processUrl(lastUrl);

// Then, check for URL changes every second.
// This is very reliable for complex single-page applications.
setInterval(() => {
    const currentUrl = location.href;
    if (currentUrl !== lastUrl) {
        lastUrl = currentUrl;
        processUrl(currentUrl);
    }
}, 1000);
// --- Corrected, faster URL change detection ---

// Listen for the browser's back/forward navigation
window.addEventListener('popstate', processUrlChange);

// Intercept pushState and replaceState to handle SPA navigation
(function (history) {
    const pushState = history.pushState;
    history.pushState = function (state) {
        // Trigger the original pushState
        const result = pushState.apply(history, arguments);
        // Dispatch a custom event so we can listen for it
        window.dispatchEvent(new Event('pushstate'));
        return result;
    };

    const replaceState = history.replaceState;
    history.replaceState = function (state) {
        const result = replaceState.apply(history, arguments);
        window.dispatchEvent(new Event('replacestate'));
        return result;
    };
})(window.history);

// Now, listen for our custom events as well as popstate
window.addEventListener('pushstate', processUrlChange);
window.addEventListener('replacestate', processUrlChange);

// Initial check when the script is first injected
processUrlChange();