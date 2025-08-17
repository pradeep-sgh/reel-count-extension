chrome.runtime.onInstalled.addListener(() => {
    chrome.storage.sync.set({ reelCount: 0 });
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "incrementReelCount") {
        console.log("ReelCount: Received increment message from content script.");
        chrome.storage.sync.get(['reelCount'], (result) => {
            if (chrome.runtime.lastError) {
                console.error(chrome.runtime.lastError);
                return;
            }
            let newCount = (result.reelCount || 0) + 1;
            chrome.storage.sync.set({ reelCount: newCount }, () => {
                if (chrome.runtime.lastError) {
                    console.error(chrome.runtime.lastError);
                }
            });
            chrome.action.setBadgeText({ text: newCount.toString() });
            // Send message to popup if it's open
            chrome.runtime.sendMessage({ action: "updatePopup", newCount: newCount });
        });
    }
});
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.url && !changeInfo.url.includes("/reels/") && !changeInfo.url.includes("/shorts/")) {
        chrome.storage.local.remove('countedUrls');
    }
});