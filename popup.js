document.addEventListener('DOMContentLoaded', function () {
    updateCount();
});

function updateCount() {
    chrome.storage.sync.get(['reelCount'], function (result) {
        if (chrome.runtime.lastError) {
            console.error(chrome.runtime.lastError);
            return;
        }
        document.getElementById('reelCount').textContent = result.reelCount || 0;
    });
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "updatePopup") {
        document.getElementById('reelCount').textContent = request.newCount;
    }
});