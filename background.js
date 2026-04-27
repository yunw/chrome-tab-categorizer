// Background service worker for Tab Categorizer extension

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getAllTabs') {
    getAllTabs().then(tabs => sendResponse({ tabs }));
    return true; // Indicates async response
  }
});

// Get all tabs from all windows
async function getAllTabs() {
  const windows = await chrome.windows.getAll({ populate: true });
  const allTabs = [];
  
  windows.forEach(window => {
    window.tabs.forEach(tab => {
      if (tab.url && !tab.url.startsWith('chrome://') && !tab.url.includes('chrome-start-page.html') && tab.title !== 'My Chrome Tabs') {
        allTabs.push({
          id: tab.id,
          url: tab.url,
          title: tab.title,
          favIconUrl: tab.favIconUrl,
          windowId: tab.windowId
        });
      }
    });
  });
  
  return allTabs;
}
