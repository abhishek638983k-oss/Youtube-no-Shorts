# Installation Guide

This guide explains how to download and install **YouTube No Shorts** from GitHub on Chromium-based browsers such as Google Chrome, Microsoft Edge, Brave, and other compatible browsers.

## 1. Download the Extension

### Option 1: Download as ZIP

1. Go to this project's GitHub repository.
2. Click the green **Code** button.
3. Select **Download ZIP**.
4. Extract the downloaded ZIP file to a location you can easily find.

> **Important:** Make sure you select the folder containing the `manifest.json` file when installing the extension.

### Option 2: Clone the Repository

If you have Git installed, you can clone the repository:

bash
git clone https://github.com/abhishek638983k-oss/Youtube-no-Shorts.git

Then open the downloaded project folder.

## 2. Open the Extensions Page

Open your Chromium-based browser and navigate to its extensions page.

### Google Chrome

chrome://extensions/

### Microsoft Edge

edge://extensions/

### Brave

brave://extensions/

Other Chromium-based browsers usually provide a similar extensions management page.

## 3. Enable Developer Mode

On the Extensions page:

1. Find the **Developer mode** toggle.
2. Turn it **ON**.

Developer mode is required to load an unpacked extension from a local folder.

## 4. Load the Extension

1. Click **Load unpacked**.
2. Browse to the folder where you downloaded or cloned this project.
3. Select the **extension folder** — the folder that contains `manifest.json`.
4. Confirm the selection.

The extension should now appear on your browser's Extensions page. Chromium's official documentation describes this same installation flow: enable Developer Mode and select **Load unpacked** to choose the extension directory.

## 5. Use the Extension

Once installed:

1. Open YouTube.
2. The extension should automatically start working.
3. If the extension has an icon or popup, you can find it in your browser's **Extensions** menu.
4. You can pin the extension to your toolbar for easier access.

Enjoy YouTube without Shorts!

## Updating the Extension

If you download a newer version from GitHub:

1. Replace the old extension files with the new version.
2. Open the browser's Extensions page.
3. Find **YouTube No Shorts**.
4. Click the **Reload** button.

Alternatively, remove the old version and repeat the installation steps above.

## Troubleshooting

### I cannot find the "Load unpacked" button

Make sure **Developer mode** is enabled.

### The extension will not load

Check that you selected the correct folder. The selected folder should directly contain:

manifest.json

### The extension shows an error

Open the Extensions page and check the error message shown under the extension. Make sure all project files were downloaded and extracted correctly.

### The extension is not working

Try the following:

1. Reload the extension from the Extensions page.
2. Refresh the YouTube tab.
3. Restart your browser.
4. Make sure you are using the latest version of the extension.

## Important Note

Because this extension is installed manually from source rather than through a browser extension store, you should only download it from the official GitHub repository that you trust.

For more information about loading unpacked extensions, see the official [Chrome Extensions documentation](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world?authuser=19&utm_source=chatgpt.com).
