# YouTube No Shorts

A lightweight, privacy-respecting browser extension that removes YouTube Shorts from your YouTube experience while keeping normal videos intact.

## What This Extension Does

This extension:

- ✅ Hides Shorts shelves on the YouTube homepage
- ✅ Removes Shorts from search results
- ✅ Removes Shorts from subscription pages
- ✅ Removes Shorts from channel pages
- ✅ Removes Shorts from recommendations
- ✅ Prevents navigation to the Shorts player
- ✅ Redirects direct Shorts URLs (`/shorts/VIDEO_ID`) to YouTube homepage
- ✅ Works with YouTube's dynamic single-page app (SPA) navigation
- ✅ Handles dynamically loaded Shorts after scrolling
- ✅ Keeps normal YouTube videos fully functional
- ✅ Includes enable/disable toggle

## What This Extension Does NOT Do

- ❌ Block or modify normal YouTube videos
- ❌ Block `/watch` URLs
- ❌ Interfere with YouTube comments, subscriptions, or playlists
- ❌ Collect user data or analytics
- ❌ Communicate with external servers
- ❌ Modify video playback
- ❌ Interfere with YouTube login or account functionality

## How It Works

### Architecture Overview

The extension uses a **multi-layered defensive strategy** to identify and remove Shorts:

#### Layer 1: CSS Hiding (styles.css)

Fast, immediate hiding of reliably identifiable Shorts elements:

- Shorts shelves with known aria-labels or titles
- Video renderers with 9:16 (vertical) aspect ratios
- Rich items containing `/shorts/` links
- Navigation items pointing to Shorts

#### Layer 2: JavaScript Detection (content.js)

Intelligent detection using multiple signals:

- **Container Detection**: Identifies Shorts shelves by aria-label, title, or internal structure
- **Element Detection**: Identifies Shorts videos by aspect ratio, parent context, or link target
- **Link Detection**: Finds and processes all `/shorts/` links
- **Context Analysis**: Checks if elements are inside Shorts containers

#### Layer 3: Dynamic Mutation Observation

Watches for newly inserted content and processes it:

- MutationObserver detects new DOM additions
- Debounced processing (300ms) prevents performance issues
- Processes added nodes without rescanning the entire page

#### Layer 4: SPA Navigation Detection

YouTube uses client-side navigation without full page reloads:

- URL change detection every 500ms
- Triggers page reprocessing when URL changes
- Handles home → search → channel navigation seamlessly

#### Layer 5: Link Interception

Prevents Shorts navigation at the click level:

- Captures clicks on Shorts links
- Prevents default navigation
- Redirects to YouTube homepage

#### Layer 6: Direct URL Detection

Catches direct Shorts URL entry:

- Detects `/shorts/VIDEO_ID` paths
- Immediately redirects to YouTube homepage
- Prevents Shorts player from rendering

### Why Multiple Detection Methods?

YouTube's DOM structure changes frequently:

- YouTube updates its UI layout
- Custom elements and attributes change
- New Shorts presentation formats appear

By using **multiple independent detection signals**, the extension remains effective even when one method becomes outdated. If YouTube changes its aria-labels, the aspect-ratio-based detection still works. If YouTube changes aspect ratios, the link-based detection still works.

### How Shorts Are Identified (Without False Positives)

**Shorts Signals:**

1. Element inside container with `aria-label="Shorts"` or similar
2. Video renderer with 9:16 or 405:720 aspect ratio (vertical video)
3. Link with `href="/shorts/VIDEO_ID"`
4. Navigation item pointing to `/shorts`

**Normal Video Safeguards:**

1. `/watch?v=` URLs are never blocked
2. Vertical aspect ratios only trigger removal if in a Shorts container
3. Title containing "short" doesn't trigger removal (e.g., "10 SHORTCUT TIPS")
4. Only actual YouTube Shorts custom elements are processed

## Installation

### Step 1: Open Brave Browser

Launch Brave or Chromium-based browser.

### Step 2: Enable Developer Mode

1. Navigate to `brave://extensions/` (or `chrome://extensions/`)
2. Enable **Developer mode** using the toggle in the top-right corner

### Step 3: Load the Extension

1. Click **Load unpacked**
2. Navigate to and select the `youtube-no-shorts` folder
3. The extension should appear in your extensions list

### Step 4: Verify Installation

1. Open [https://www.youtube.com](https://www.youtube.com)
2. Look for the "YouTube No Shorts" icon in your extension menu
3. Verify that Shorts shelf is hidden/missing from the homepage

### Step 5: Configure (Optional)

- Click the extension icon to open the popup
- Use the toggle to enable/disable the extension
- Your preference is saved automatically

## Usage

### Disabling the Extension

1. Click the "YouTube No Shorts" icon in your extension menu
2. Toggle "Extension Enabled" to OFF
3. YouTube will display Shorts normally
4. Filtering stops immediately

### Re-enabling the Extension

1. Click the "YouTube No Shorts" icon
2. Toggle "Extension Enabled" to ON
3. Shorts are hidden again
4. This affects the current YouTube tab and future tabs

### Uninstalling

1. Navigate to `brave://extensions/`
2. Find "YouTube No Shorts"
3. Click the **Remove** button

## Debugging

### Enable Debug Logging

Edit `content.js` and change:

```javascript
const DEBUG = false;
```

to:

```javascript
const DEBUG = true;
```

Then reload the extension:

1. Go to `brave://extensions/`
2. Find "YouTube No Shorts"
3. Click the reload icon

Open YouTube in a new tab and check the browser console (F12) for detailed logging.

### Debug Functions

When DEBUG is enabled, you can use these functions in the browser console:

```javascript
// Test detection functions
window.youtubeNoShortsDebug.isShortsElement(element); // Returns true if element is Shorts
window.youtubeNoShortsDebug.isShortsLink(element); // Returns true if link points to Shorts
window.youtubeNoShortsDebug.isShortsShelf(element); // Returns true if element is Shorts shelf

// Manually trigger processing
window.youtubeNoShortsDebug.processPage();

// Check extension state
window.youtubeNoShortsDebug.isEnabled();
window.youtubeNoShortsDebug.setEnabled(true / false);
```

### Reload After Changes

After editing any extension file:

1. Go to `brave://extensions/`
2. Find "YouTube No Shorts"
3. Click the circular reload icon
4. YouTube will need to be refreshed or reopened to see changes

## Testing

### TEST 1: Homepage Shorts Shelf Hidden

**Steps:**

1. Open [https://www.youtube.com](https://www.youtube.com)
2. Look for the "Shorts" section

**Expected Result:**

- No Shorts shelf visible
- Homepage looks normal otherwise
- Recommended videos are still visible

### TEST 2: Normal Video Playback

**Steps:**

1. Click on any regular YouTube video
2. Play the video

**Expected Result:**

- Video plays normally
- No interference with playback
- Video controls work
- Comments load normally

### TEST 3: Search Results

**Steps:**

1. Search for something on YouTube (e.g., "tutorial")
2. Check results

**Expected Result:**

- Shorts results are missing
- Normal video results visible
- Search works normally

### TEST 4: Scrolling/Infinite Load

**Steps:**

1. Open YouTube homepage
2. Scroll down to load more recommendations

**Expected Result:**

- New content loads
- Any Shorts in new content are immediately hidden
- No Shorts appear as you scroll

### TEST 5: SPA Navigation

**Steps:**

1. Open YouTube home
2. Click on "Subscriptions"
3. Navigate to a channel
4. Return to home

**Expected Result:**

- Shorts remain hidden throughout
- No Shorts appear when switching sections
- No full page reloads needed

### TEST 6: Direct Shorts Link Click

**Steps:**

1. If you somehow see a Shorts thumbnail (e.g., in search before it's removed)
2. Try to click it

**Expected Result:**

- Navigation is blocked
- You're redirected to YouTube homepage
- Shorts player never loads

### TEST 7: Direct Shorts URL Entry

**Steps:**

1. Manually enter `https://www.youtube.com/shorts/VIDEOID` in address bar
2. Press Enter

**Expected Result:**

- Page redirects to `https://www.youtube.com/`
- Shorts player never loads
- You arrive at YouTube homepage

### TEST 8: Extension Toggle - Disable

**Steps:**

1. Click extension icon
2. Toggle "Extension Enabled" to OFF
3. Refresh or navigate on YouTube

**Expected Result:**

- Shorts appear again
- Extension is clearly disabled in popup
- Filtering stops

### TEST 9: Extension Toggle - Re-enable

**Steps:**

1. Click extension icon
2. Toggle "Extension Enabled" to ON
3. Refresh or navigate on YouTube

**Expected Result:**

- Shorts disappear again
- Extension is clearly enabled in popup
- Filtering resumes

### TEST 10: Normal Recommendations

**Steps:**

1. Open YouTube homepage with extension enabled
2. Scroll through recommendations

**Expected Result:**

- Normal video recommendations visible
- Only Shorts are hidden
- No regular content missing

## Known Limitations

1. **YouTube DOM Changes**: YouTube frequently updates its frontend. If YouTube changes how it structures Shorts or if it introduces new custom elements, selectors may need updating. The extension is designed to detect this and continue working, but updates may be needed.

2. **CSS Aspect Ratio Selectors**: Some browsers may handle CSS aspect-ratio selectors differently. The extension has fallbacks in JavaScript.

3. **New Shorts Formats**: If YouTube introduces new Shorts presentation methods (e.g., overlay, modal), the extension may need updates.

4. **Related Videos**: In some cases, if a video title contains the word "shorts" (e.g., "10 SHORT TRICKS"), the extension is smart enough not to hide it. But edge cases may exist.

5. **Disabled in Incognito**: By default, extensions don't run in Incognito/Private windows. You can enable this in extension settings if desired.

## Most Likely to Need Updates

The following components are most likely to require updates if YouTube changes:

1. **styles.css** - CSS selectors based on YouTube's current class names and aria-labels
    - Look for: YouTube changing Shorts shelf aria-label
    - Look for: YouTube changing container class names

2. **SHORTS_CONFIG in content.js** - Selector configuration
    - Look for: YouTube introducing new custom elements
    - Look for: YouTube changing ytd-\* component names
    - Look for: YouTube changing aria-label patterns

3. **Detection Functions** - Element identification logic
    - `isShortsShelf()` - relies on aria-label and known element types
    - `isShortsElement()` - relies on aspect ratio and parent structure
    - `isInShortsContainer()` - relies on parent chain analysis

## Relatively Stable

These components are unlikely to change:

- **Manifest V3 basics** - Google's commitment to Manifest V3 is long-term
- **Storage API** - chrome.storage.local is stable
- **Link interception** - Preventing navigation to `/shorts/` URLs is unlikely to break
- **URL detection** - `/shorts/VIDEO_ID` URL structure is fundamental to Shorts

## Privacy & Safety

This extension:

- ✅ Runs entirely locally in your browser
- ✅ Does not communicate with external servers
- ✅ Does not collect or transmit user data
- ✅ Does not track YouTube viewing
- ✅ Does not modify YouTube account or settings
- ✅ Does not interfere with YouTube authentication
- ✅ Source is readable and auditable
- ✅ Only uses minimal required permissions

## Technical Specifications

### Manifest Version

- Manifest V3 (Chromium standard)

### Permissions Required

- `storage` - To save enabled/disabled state
- `scripting` - Standard for content scripts (implicit in Manifest V3)

### Host Permissions

- `https://www.youtube.com/*` - YouTube main domain only

### Files

- `manifest.json` - Extension configuration
- `content.js` - Main detection and filtering logic
- `styles.css` - CSS-based Shorts hiding
- `popup.html` - Extension popup UI
- `popup.js` - Popup toggle functionality
- `rules.json` - Network rules (currently empty, for future use)

## File Structure

```
youtube-no-shorts/
├── manifest.json          # Extension configuration (Manifest V3)
├── content.js             # Core filtering logic (multi-signal detection)
├── styles.css             # CSS-based hiding
├── popup.html             # Extension popup UI
├── popup.js               # Toggle functionality
├── rules.json             # Network filter rules (reserved)
└── README.md              # This file
```

## Architecture Rationale

### Why Not Just Hide Everything With CSS?

CSS alone isn't reliable because:

- YouTube's class names and selectors change
- Shorts can appear with different HTML structures
- Some Shorts might not have consistent styling
- Context-aware decisions require JavaScript

### Why Multiple Detection Methods?

YouTube is a large, constantly changing application. By using multiple independent detection signals, the extension can survive YouTube UI updates that would break simpler solutions.

### Why debounce MutationObserver?

- Without debouncing: Every single DOM change triggers full-page processing (very slow)
- With debouncing: Multiple changes are batched and processed once (efficient)
- 300ms debounce allows YouTube to finish rendering before processing

### Why Check URLs Every 500ms?

YouTube uses client-side routing (React/Lit-based SPA). URL changes don't always trigger events that can be reliably observed. Periodic checking is simple and reliable.

### Why Intercept Clicks?

Some YouTube links might bypass the extension's hidden elements (e.g., if JavaScript creates links dynamically). Click interception adds an extra layer of defense.

## Contributing / Updating

If YouTube changes and Shorts are no longer hidden:

1. **Enable DEBUG mode** in `content.js`
2. **Open browser console** (F12)
3. **Inspect Shorts elements** in DevTools
4. **Check console logs** for detection failures
5. **Update SHORTS_CONFIG** or detection functions
6. **Reload extension** and test
7. **Use debug functions** to test selectors

## Version History

### v1.0.0

- Initial release
- Multi-signal Shorts detection
- MutationObserver for dynamic content
- SPA navigation detection
- Link interception
- Enable/disable toggle
- Debug mode

## License

This extension is provided as-is for personal use.

## Support

If the extension stops working after a YouTube update:

1. Enable DEBUG mode and check console
2. Verify the extension is enabled in the popup
3. Check if YouTube's DOM structure has changed significantly
4. Review this README for update guidance
5. Consider creating an issue if you believe the DOM structure has fundamentally changed

---

**Questions? Having issues?**

- Reload the extension: `brave://extensions/` → click reload
- Check the browser console for debug messages (enable DEBUG mode)
- Verify Shorts elements are actually being detected (use DevTools)
- Try disabling and re-enabling the extension
