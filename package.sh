#!/bin/bash

# Package Chrome Extension for Web Store
# Usage: ./package.sh [version]

VERSION=${1:-"1.0.0"}
EXTENSION_NAME="tab-categorizer"
ZIP_FILE="${EXTENSION_NAME}-v${VERSION}.zip"

echo "Packaging Tab Categorizer Extension v${VERSION}..."

# Create temp directory for packaging
TEMP_DIR="temp_package"
rm -rf "$TEMP_DIR"
mkdir -p "$TEMP_DIR"

# Copy all extension files (excluding package script and temp files)
cp manifest.json "$TEMP_DIR/"
cp background.js "$TEMP_DIR/"
cp popup.html "$TEMP_DIR/"
cp popup.js "$TEMP_DIR/"
cp icon.svg "$TEMP_DIR/"
cp README.md "$TEMP_DIR/"

# Create ZIP file
cd "$TEMP_DIR"
zip -r "../$ZIP_FILE" *
cd ..

# Cleanup
rm -rf "$TEMP_DIR"

echo "✅ Package created: $ZIP_FILE"
echo "Upload this file to Chrome Web Store Developer Dashboard"
