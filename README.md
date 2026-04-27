# Tab Categorizer Chrome Extension

A Chrome extension that helps you organize your open tabs by categorizing them and generating a custom start page for your browser.

## Features

- **Load all open tabs** from all Chrome windows
- **Auto-categorize tabs** by domain name (e.g., github.com, youtube.com)
- **Manual categorization** with drag-and-drop functionality
- **Custom categories** - create your own category names
- **Generate start page** - export your categorized tabs as a beautiful HTML start page
- **Persistent storage** - your categories are saved locally

## Installation

### Step 1: Load the Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" using the toggle in the top-right corner
3. Click the "Load unpacked" button
4. Select this project folder (`windsurf-project-2`)
5. The extension should now appear in your extensions list

### Step 2: Use the Extension

1. Click the extension icon in your Chrome toolbar
2. Click **"Load Tabs"** to fetch all your open tabs
3. Click **"Auto Categorize"** to automatically group tabs by domain
4. Optionally:
   - Create new categories with **"+ Add Category"**
   - Rename categories by clicking the category name
   - Drag and drop tabs between categories
5. Click **"Generate Start Page"** to download your custom start page HTML file

### Step 3: Set as Chrome Start Page

1. After generating the start page, find the downloaded `chrome-start-page.html` file
2. Move it to a permanent location (e.g., your Documents folder)
3. In Chrome, go to `chrome://settings/`
4. Under "On startup", select "Open a specific page or set of pages"
5. Click "Add a new page"
6. Enter the full path to your `chrome-start-page.html` file:
   - On Mac: `file:///Users/YOURNAME/Documents/chrome-start-page.html`
   - On Windows: `file:///C:/Users/YOURNAME/Documents/chrome-start-page.html`
7. Click "Add"

### Alternative: Set as Homepage

1. In Chrome, go to `chrome://settings/`
2. Under "Appearance", enable "Show Home button"
3. Click the second radio button and enter the file path to your start page
4. Now you can click the Home button to access your categorized tabs

## Updating Your Start Page

Whenever you want to update your start page with new tabs:

1. Open the extension popup
2. Click "Load Tabs" to refresh the tab list
3. Reorganize or auto-categorize as needed
4. Click "Generate Start Page" to download a new version
5. Replace the old `chrome-start-page.html` file with the new one

## How It Works

- **Tab Loading**: The extension uses the Chrome Tabs API to fetch all open tabs across all windows
- **Categorization**: Tabs are grouped by domain name (the part after https:// and before the first /)
- **Storage**: Your categories are saved in Chrome's local storage, so they persist between sessions
- **Start Page Generation**: The extension creates a self-contained HTML file with all your categorized tabs, styled with a modern gradient design

## File Structure

```
windsurf-project-2/
├── manifest.json          # Extension configuration
├── background.js          # Service worker for tab access
├── popup.html            # Extension popup UI
├── popup.js              # Popup logic and categorization
├── icon.svg              # Extension icon
├── package.sh            # Script to package for Web Store
├── install.sh            # Local installation helper
├── STORE_LISTING.md       # Chrome Web Store listing content
├── PUBLISHING_GUIDE.md    # Detailed publishing instructions
├── store-assets/         # Directory for Web Store assets
│   └── README.md         # Asset requirements
├── .windsurf/
│   └── workflows/
│       └── create-tab-categorizer.md  # AI workflow
└── README.md             # This file
```

## Permissions Required

- **tabs**: To read your open tabs
- **storage**: To save your categories
- **activeTab**: To access the current tab
- **downloads**: To export the start page HTML file

## Tips

- Use "Auto Categorize" first, then manually adjust categories as needed
- Drag tabs between categories to reorganize
- Rename categories to match your workflow (e.g., "Work", "Personal", "Research")
- Empty categories are automatically removed (except "Uncategorized")
- The generated start page is a single HTML file with no external dependencies

## Troubleshooting

**Extension not loading**: Make sure Developer mode is enabled in chrome://extensions/

**Tabs not loading**: Ensure you have tabs open (chrome:// tabs are excluded)

**Start page not opening**: Use the full file:// URL format with forward slashes

**Categories not saving**: Check that Chrome allows local storage for extensions

## Customization

You can customize the start page appearance by editing the `generateStartPageHTML()` function in `popup.js`. The CSS is embedded in the generated HTML, so you can modify colors, layouts, and styles to your preference.

## Publishing to Chrome Web Store

To publish this extension to the Chrome Web Store for others to use:

1. **Package the extension:**
   ```bash
   ./package.sh 1.0.0
   ```
   This creates a ZIP file ready for upload.

2. **Prepare store assets:**
   - Create screenshots (see `store-assets/README.md`)
   - Convert icon.svg to PNG (128x128)
   - Host a privacy policy page

3. **Submit to Chrome Web Store:**
   - Go to https://chrome.google.com/webstore/devconsole
   - Upload the ZIP file
   - Fill in store listing (use content from `STORE_LISTING.md`)
   - Submit for review

For detailed instructions, see `PUBLISHING_GUIDE.md`.

## License

MIT License - Feel free to modify and use as needed.
