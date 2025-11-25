// Google Docs Macro Authorization Helper
// Automates the authorization flow for Google Docs macros

(function () {
  'use strict';

  console.log('[Macro Auth Helper] Extension loaded on:', window.location.href);

  // Delay to ensure page is fully loaded
  const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  // Function to click an element
  function clickElement(element, description) {
    if (element) {
      console.log(`[Macro Auth Helper] Clicking: ${description}`);
      element.click();
      return true;
    }
    return false;
  }

  // Step 1: Handle "Authorization required" dialog in Google Docs
  async function handleAuthorizationDialog() {
    // Look for the OK button in the authorization dialog
    const okButton = Array.from(document.querySelectorAll('button, div[role="button"]'))
      .find(el => el.textContent.trim() === 'OK' &&
        document.body.textContent.includes('Authorization required'));

    if (okButton) {
      await delay(500);
      return clickElement(okButton, 'Authorization required - OK button');
    }
    return false;
  }

  // Step 2: Handle account chooser
  async function handleAccountChooser() {
    if (window.location.href.includes('accountchooser')) {
      console.log('[Macro Auth Helper] On account chooser page');

      // Wait a bit for the page to fully load
      await delay(1000);

      // Look for the user's account element
      const accountElement = document.querySelector('div[data-email]');
      if (accountElement) {
        return clickElement(accountElement, 'Account selection');
      }

      // Alternative: look for any clickable account
      const accountDiv = Array.from(document.querySelectorAll('div'))
        .find(el => el.textContent.includes('@gmail.com') &&
          el.getAttribute('role') !== 'button');

      if (accountDiv) {
        const clickableParent = accountDiv.closest('[role="link"], [role="button"], li, div[data-identifier]');
        if (clickableParent) {
          return clickElement(clickableParent, 'Account (alternative method)');
        }
      }
    }
    return false;
  }

  // Step 3: Handle "Google hasn't verified this app" warning
  async function handleUnverifiedWarning() {
    if (window.location.href.includes('/oauth/warning') ||
      document.body.textContent.includes("Google hasn't verified this app")) {

      console.log('[Macro Auth Helper] On unverified app warning page');
      await delay(1000);

      // First, click "Advanced" if it's visible
      const advancedLink = Array.from(document.querySelectorAll('a, button, div[role="button"]'))
        .find(el => el.textContent.trim() === 'Advanced');

      if (advancedLink && advancedLink.offsetParent !== null) {
        clickElement(advancedLink, 'Advanced link');
        await delay(1000);
      }

      // Then click "Go to [App Name] (unsafe)" link
      const unsafeLink = Array.from(document.querySelectorAll('a'))
        .find(el => el.textContent.includes('unsafe'));

      if (unsafeLink) {
        return clickElement(unsafeLink, 'Go to unsafe app link');
      }
    }
    return false;
  }

  // Step 4: Handle permissions consent page
  async function handlePermissionsConsent() {
    if (window.location.href.includes('/consentsummary') ||
      document.body.textContent.includes('wants access to your Google Account')) {

      console.log('[Macro Auth Helper] On permissions consent page');
      await delay(1500);

      // Find and check "Select all" checkbox - try multiple methods
      let selectAllCheckbox = null;

      // Debug: Log all text on page containing "Select"
      const allText = document.body.textContent;
      console.log('[Macro Auth Helper] Page contains "Select":', allText.includes('Select'));

      // Method 1: Look for checkbox near "Select all" text
      const selectAllText = Array.from(document.querySelectorAll('*'))
        .find(el => el.textContent.trim() === 'Select all');

      if (selectAllText) {
        console.log('[Macro Auth Helper] Found "Select all" text element');
        console.log('[Macro Auth Helper] Element tag:', selectAllText.tagName);
        console.log('[Macro Auth Helper] Parent tag:', selectAllText.parentElement?.tagName);

        // Look for checkbox in the same parent or nearby
        selectAllCheckbox = selectAllText.parentElement?.querySelector('input[type="checkbox"]') ||
          selectAllText.querySelector('input[type="checkbox"]') ||
          selectAllText.previousElementSibling?.querySelector('input[type="checkbox"]');

        if (selectAllCheckbox) {
          console.log('[Macro Auth Helper] Found checkbox via method 1');
        }
      } else {
        console.log('[Macro Auth Helper] Could not find "Select all" text element');
      }

      // Method 2: Find all checkboxes and look for one associated with "Select all"
      if (!selectAllCheckbox) {
        console.log('[Macro Auth Helper] Trying alternative checkbox search');
        const allCheckboxes = document.querySelectorAll('input[type="checkbox"]');
        console.log(`[Macro Auth Helper] Found ${allCheckboxes.length} checkboxes on page`);

        for (let i = 0; i < allCheckboxes.length; i++) {
          const cb = allCheckboxes[i];
          const parent = cb.parentElement;
          const grandparent = parent?.parentElement;

          // Check parent text
          const parentText = parent ? parent.textContent : '';
          const grandparentText = grandparent ? grandparent.textContent : '';

          console.log(`[Macro Auth Helper] Checkbox ${i}:`);
          console.log(`  Parent text (first 60 chars): "${parentText.substring(0, 60).trim()}"`);
          console.log(`  Grandparent text (first 60 chars): "${grandparentText.substring(0, 60).trim()}"`);

          if (parentText.includes('Select all') || grandparentText.includes('Select all')) {
            console.log(`[Macro Auth Helper] Found checkbox via method 2 (checkbox ${i})`);
            selectAllCheckbox = cb;
            break;
          }
        }
      }

      // Method 3: Look for first checkbox (Select all is usually the first one)
      if (!selectAllCheckbox) {
        console.log('[Macro Auth Helper] Trying method 3: first checkbox');
        const allCheckboxes = document.querySelectorAll('input[type="checkbox"]');
        if (allCheckboxes.length > 0) {
          selectAllCheckbox = allCheckboxes[0];
          console.log('[Macro Auth Helper] Using first checkbox as fallback');
        }
      }

      if (selectAllCheckbox) {
        console.log('[Macro Auth Helper] Found select all checkbox, checked status:', selectAllCheckbox.checked);
        if (!selectAllCheckbox.checked) {
          console.log('[Macro Auth Helper] Clicking "Select all" checkbox');
          selectAllCheckbox.click();
          await delay(1000);
          console.log('[Macro Auth Helper] Checkbox now checked:', selectAllCheckbox.checked);
        }
      } else {
        console.log('[Macro Auth Helper] WARNING: Could not find "Select all" checkbox');
      }

      // Find and click "Continue" button
      const continueButton = Array.from(document.querySelectorAll('button, div[role="button"]'))
        .find(el => el.textContent.trim() === 'Continue');

      if (continueButton) {
        await delay(500);
        return clickElement(continueButton, 'Continue button');
      } else {
        console.log('[Macro Auth Helper] WARNING: Could not find Continue button');
      }
    }
    return false;
  }

  // Main automation function
  async function automate() {
    console.log('[Macro Auth Helper] Running automation...');

    // Try each handler in sequence
    const handlers = [
      handleAuthorizationDialog,
      handleAccountChooser,
      handleUnverifiedWarning,
      handlePermissionsConsent
    ];

    for (const handler of handlers) {
      try {
        const success = await handler();
        if (success) {
          console.log('[Macro Auth Helper] Successfully handled step');
          return;
        }
      } catch (error) {
        console.error('[Macro Auth Helper] Error in handler:', error);
      }
    }
  }

  // Run automation after page loads
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      setTimeout(automate, 1000);
    });
  } else {
    setTimeout(automate, 1000);
  }

  // Also observe for dynamic content changes (for dialogs that appear later)
  const observer = new MutationObserver((mutations) => {
    // Check if authorization dialog appeared
    const hasAuthDialog = document.body.textContent.includes('Authorization required');
    if (hasAuthDialog) {
      console.log('[Macro Auth Helper] Authorization dialog detected');
      setTimeout(automate, 500);
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

})();
