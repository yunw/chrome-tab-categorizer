// Popup script for Tab Categorizer

let allTabs = [];
let categories = [];

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('loadTabs').addEventListener('click', loadTabs);
  document.getElementById('autoCategorize').addEventListener('click', autoCategorize);
  document.getElementById('addCategory').addEventListener('click', addCategory);
  document.getElementById('exportStartPage').addEventListener('click', exportStartPage);
  
  // Load saved categories
  chrome.storage.local.get(['categories'], (result) => {
    if (result.categories) {
      categories = result.categories;
      renderCategories();
    }
  });
});

function showStatus(message, type) {
  const status = document.getElementById('status');
  status.textContent = message;
  status.className = `status ${type}`;
}

async function loadTabs() {
  showStatus('Loading tabs...', 'loading');
  
  try {
    const response = await chrome.runtime.sendMessage({ action: 'getAllTabs' });
    allTabs = response.tabs;
    
    if (allTabs.length === 0) {
      showStatus('No tabs found', 'error');
      return;
    }
    
    showStatus(`Loaded ${allTabs.length} tabs`, 'success');
    
    // Initialize with uncategorized category if no categories exist
    if (categories.length === 0) {
      categories = [{
        id: 'uncategorized',
        name: 'Uncategorized',
        tabs: allTabs.map(tab => tab.id)
      }];
    } else {
      // Add new tabs to uncategorized
      const uncategorized = categories.find(c => c.id === 'uncategorized') || {
        id: 'uncategorized',
        name: 'Uncategorized',
        tabs: []
      };
      
      const existingTabIds = categories.flatMap(c => c.tabs);
      const newTabs = allTabs.filter(tab => !existingTabIds.includes(tab.id));
      
      if (newTabs.length > 0) {
        if (!categories.find(c => c.id === 'uncategorized')) {
          categories.push(uncategorized);
        }
        uncategorized.tabs.push(...newTabs.map(tab => tab.id));
      }
    }
    
    renderCategories();
    document.getElementById('categoriesContainer').classList.add('active');
    
  } catch (error) {
    showStatus(`Error loading tabs: ${error.message}`, 'error');
  }
}

function autoCategorize() {
  if (allTabs.length === 0) {
    showStatus('Please load tabs first', 'error');
    return;
  }
  
  showStatus('Auto-categorizing tabs...', 'loading');
  
  // Reset categories
  categories = [];
  
  // Categorize by domain
  const domainGroups = {};
  
  allTabs.forEach(tab => {
    try {
      const url = new URL(tab.url);
      const domain = url.hostname.replace('www.', '');
      
      if (!domainGroups[domain]) {
        domainGroups[domain] = [];
      }
      domainGroups[domain].push(tab.id);
    } catch (e) {
      // Invalid URL, add to uncategorized
      if (!domainGroups['Other']) {
        domainGroups['Other'] = [];
      }
      domainGroups['Other'].push(tab.id);
    }
  });
  
  // Create categories from domain groups
  Object.keys(domainGroups).forEach((domain, index) => {
    categories.push({
      id: `category-${index}`,
      name: domain.charAt(0).toUpperCase() + domain.slice(1),
      tabs: domainGroups[domain]
    });
  });
  
  renderCategories();
  saveCategories();
  showStatus(`Auto-categorized into ${categories.length} categories`, 'success');
}

function addCategory() {
  const id = `category-${Date.now()}`;
  categories.push({
    id: id,
    name: 'New Category',
    tabs: []
  });
  renderCategories();
  saveCategories();
}

function renderCategories() {
  const container = document.getElementById('categoriesList');
  container.innerHTML = '';
  
  categories.forEach((category, categoryIndex) => {
    const categoryDiv = document.createElement('div');
    categoryDiv.className = 'category';
    if (category.id === 'uncategorized') {
      categoryDiv.classList.add('uncategorized');
    }
    
    const header = document.createElement('div');
    header.className = 'category-header';
    
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.className = 'category-name';
    nameInput.value = category.name;
    nameInput.addEventListener('change', (e) => {
      categories[categoryIndex].name = e.target.value;
      saveCategories();
    });
    
    header.appendChild(nameInput);
    categoryDiv.appendChild(header);
    
    const tabsContainer = document.createElement('div');
    tabsContainer.className = 'category-tabs';
    
    const tabsGrid = document.createElement('div');
    tabsGrid.className = 'tabs-grid';
    
    category.tabs.forEach(tabId => {
      const tab = allTabs.find(t => t.id === tabId);
      if (tab) {
        const tabItem = document.createElement('div');
        tabItem.className = 'tab-item';
        tabItem.draggable = true;
        
        const favicon = document.createElement('img');
        favicon.src = tab.favIconUrl || 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><rect fill="%23ccc" width="16" height="16"/></svg>';
        favicon.onerror = () => {
          favicon.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><rect fill="%23ccc" width="16" height="16"/></svg>';
        };
        
        const title = document.createElement('div');
        title.className = 'tab-title';
        title.textContent = tab.title;
        title.title = tab.title;
        
        const url = document.createElement('div');
        url.className = 'tab-url';
        url.textContent = tab.url;
        url.title = tab.url;
        
        tabItem.appendChild(favicon);
        tabItem.appendChild(title);
        tabItem.appendChild(url);
        
        // Add drag and drop functionality
        tabItem.addEventListener('dragstart', (e) => {
          e.dataTransfer.setData('text/plain', JSON.stringify({ tabId, fromCategoryIndex: categoryIndex }));
        });
        
        tabsGrid.appendChild(tabItem);
      }
    });
    
    tabsContainer.appendChild(tabsGrid);
    
    // Allow dropping tabs into this category
    tabsContainer.addEventListener('dragover', (e) => {
      e.preventDefault();
    });
    
    tabsContainer.addEventListener('drop', (e) => {
      e.preventDefault();
      const data = JSON.parse(e.dataTransfer.getData('text/plain'));
      moveTabToCategory(data.tabId, data.fromCategoryIndex, categoryIndex);
    });
    
    categoryDiv.appendChild(tabsContainer);
    container.appendChild(categoryDiv);
  });
}

function moveTabToCategory(tabId, fromCategoryIndex, toCategoryIndex) {
  // Remove from source category
  const fromCategory = categories[fromCategoryIndex];
  const tabIndex = fromCategory.tabs.indexOf(tabId);
  if (tabIndex > -1) {
    fromCategory.tabs.splice(tabIndex, 1);
  }
  
  // Add to target category
  categories[toCategoryIndex].tabs.push(tabId);
  
  // Remove empty categories (except uncategorized)
  categories = categories.filter(c => c.tabs.length > 0 || c.id === 'uncategorized');
  
  renderCategories();
  saveCategories();
}

function saveCategories() {
  chrome.storage.local.set({ categories });
}

function exportStartPage() {
  if (categories.length === 0) {
    showStatus('No categories to export', 'error');
    return;
  }
  
  showStatus('Generating start page...', 'loading');
  
  // Generate HTML for start page
  const startPageHTML = generateStartPageHTML();
  
  // Create blob and download
  const blob = new Blob([startPageHTML], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  
  chrome.downloads.download({
    url: url,
    filename: 'chrome-start-page.html',
    saveAs: true
  }, (downloadId) => {
    if (chrome.runtime.lastError) {
      showStatus(`Error: ${chrome.runtime.lastError.message}`, 'error');
    } else {
      showStatus('Start page downloaded! See README for setup instructions.', 'success');
    }
  });
}

function generateStartPageHTML() {
  const timestamp = new Date().toLocaleString();
  
  let categoriesHTML = '';
  categories.forEach(category => {
    if (category.tabs.length > 0) {
      const tabsHTML = category.tabs.map(tabId => {
        const tab = allTabs.find(t => t.id === tabId);
        if (tab) {
          return `
            <a href="${tab.url}" class="tab-link" title="${tab.title}">
              <img src="${tab.favIconUrl || ''}" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 16 16%22><rect fill=%22%23ccc%22 width=%2216%22 height=%2216%22/></svg>'" alt="">
              <span class="tab-title">${tab.title}</span>
            </a>
          `;
        }
        return '';
      }).join('');
      
      categoriesHTML += `
        <div class="category">
          <h2 class="category-title">${category.name}</h2>
          <div class="tabs-grid">
            ${tabsHTML}
          </div>
        </div>
      `;
    }
  });
  
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My Chrome Tabs</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      padding: 40px 20px;
    }
    
    .container {
      max-width: 1200px;
      margin: 0 auto;
    }
    
    .header {
      text-align: center;
      color: white;
      margin-bottom: 40px;
    }
    
    .header h1 {
      font-size: 32px;
      margin-bottom: 8px;
    }
    
    .header p {
      opacity: 0.9;
      font-size: 14px;
    }
    
    .category {
      background: white;
      border-radius: 12px;
      padding: 24px;
      margin-bottom: 24px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }
    
    .category-title {
      font-size: 20px;
      color: #333;
      margin-bottom: 16px;
      padding-bottom: 12px;
      border-bottom: 2px solid #f0f0f0;
    }
    
    .tabs-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
      gap: 16px;
    }
    
    .tab-link {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      padding: 20px 12px;
      background: #f8f9fa;
      border-radius: 12px;
      text-decoration: none;
      color: #333;
      transition: all 0.2s;
      text-align: center;
      aspect-ratio: 1;
    }
    
    .tab-link:hover {
      background: #e9ecef;
      transform: translateY(-4px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }
    
    .tab-link img {
      width: 48px;
      height: 48px;
      border-radius: 8px;
      flex-shrink: 0;
    }
    
    .tab-title {
      font-size: 12px;
      font-weight: 500;
      line-height: 1.3;
      overflow: hidden;
      text-overflow: ellipsis;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      line-clamp: 2;
      -webkit-box-orient: vertical;
      max-height: 2.6em;
    }
    
    @media (max-width: 768px) {
      .tabs-grid {
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>📑 My Chrome Tabs</h1>
      <p>Last updated: ${timestamp}</p>
    </div>
    
    ${categoriesHTML}
  </div>
</body>
</html>`;
}
