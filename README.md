# Google Docs Macro Authorization Helper

A Firefox extension that automates the authorization approval process for Google Docs macros.

## What It Does

When you run a Google Docs macro, you typically encounter multiple authorization prompts:
1. "Authorization required" dialog
2. Account chooser
3. "Google hasn't verified this app" warning
4. Permissions consent page

This extension automatically handles all these steps for you.

## Installation

### Install in Firefox

1. Open Firefox and navigate to `about:debugging`
2. Click "This Firefox" in the left sidebar
3. Click "Load Temporary Add-on"
4. Navigate to the folder containing this extension
5. Select the `manifest.json` file

The extension will now be installed temporarily (until you restart Firefox).

### For Permanent Installation

To make the extension permanent, you'll need to either:
- Package and sign it through Mozilla (for production use)
- Use Firefox Developer Edition or Firefox Nightly with the setting `xpinstall.signatures.required` set to `false` in `about:config`

## Usage

1. Install the extension following the steps above
2. Open your Google Doc with the macro
3. Run your macro as usual
4. The extension will automatically:
   - Click "OK" on the authorization dialog
   - Select your account
   - Click "Advanced" on the warning page
   - Click "Go to [App Name] (unsafe)"
   - Check "Select all" on the permissions page
   - Click "Continue"

## Files

- `manifest.json` - Extension configuration
- `content.js` - Script that automates the authorization flow
- `README.md` - This file

## Debugging

The extension logs its actions to the browser console. To see what it's doing:
1. Open the page where authorization is happening
2. Press `F12` to open Developer Tools
3. Go to the "Console" tab
4. Look for messages starting with `[Macro Auth Helper]`

## Security Note

This extension automatically approves authorization for apps. Only use it with macros you trust and have created yourself.

## Privacy

**This extension does NOT collect any user data.** See [PRIVACY.md](PRIVACY.md) for full details.
