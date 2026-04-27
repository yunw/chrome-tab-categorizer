#!/bin/bash

# Tab Categorizer Extension - Local Installation Script
# This script helps you install the extension in Chrome

echo "🚀 Tab Categorizer Extension - Installation Guide"
echo "================================================"
echo ""
echo "This extension requires manual installation in Chrome."
echo "Please follow these steps:"
echo ""
echo "1️⃣  Open Chrome and navigate to:"
echo "   chrome://extensions/"
echo ""
echo "2️⃣  Enable 'Developer mode' using the toggle in the top-right corner"
echo ""
echo "3️⃣  Click the 'Load unpacked' button"
echo ""
echo "4️⃣  Select this folder: $(pwd)"
echo ""
echo "5️⃣  The extension should now appear in your extensions list"
echo ""
echo "✅ Installation complete!"
echo ""
echo "To use the extension:"
echo "- Click the extension icon in your Chrome toolbar"
echo "- Click 'Load Tabs' to fetch your open tabs"
echo "- Click 'Auto Categorize' to group by domain"
echo "- Click 'Generate Start Page' to export your custom start page"
echo ""
echo "For more information, see README.md"
echo ""

# Optional: Open Chrome extensions page automatically
read -p "Would you like to open chrome://extensions/ now? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]
then
    if [[ "$OSTYPE" == "darwin"* ]]; then
        open -a "Google Chrome" "chrome://extensions/"
    else
        google-chrome "chrome://extensions/" 2>/dev/null || chrome "chrome://extensions/" 2>/dev/null
    fi
fi
