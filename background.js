/**
 * Retrieves the data object for the open tab from array of query results
 * @returns {object} tab data and characteristics
 * @throws {Error} if tab object returns null
 */
async function getCurrentTab() {
  let queryOptions = { active: true, currentWindow: true };
  await chrome.tabs.query(queryOptions, (result) => {
    if (chrome.runtime.lastError) {
      throw new Error(chrome.runtime.lastError.message);
    } else {
      const tab = result[0];
      return tab;
    }
  });
}

/**
 * Retrieves an item from the local storage API.
 * @param {string} key - references a value from the storage dict
 * @returns {string} value - value referenced by the passed key
 * @throws {Error} If key does not exist in dictionary
 */
async function getFromLocalStorage(key) {
  await chrome.storage.local.get(key, (result) => {
    if (!result.key) {
      throw new Error("No matching key for the passed value.");
    } else if (chrome.runtime.lastError) {
      throw new Error(chrome.runtime.lastError.message);
    } else {
      return result.key;
    }
  });
}

/**
 * Sets key-value pair in local storage dict
 * @param {string} key
 * @param {string} value
 * @throws {Error} if the operation fails
 */
async function setInLocalStorage(key, value) {
  await chrome.storage.local.set({ key: key, value: value }, () => {
    if (chrome.runtime.lastError) {
      throw new Error(chrome.runtime.lastError.message);
    }
  });
}

/**
 * Removes value from local storage
 * @param {string} key - key which references value to remove
 * @throws {Error} if unable to remove value from local storage
 */
async function removeFromLocalStorage(key) {
  await chrome.storage.local.remove(key, () => {
    if (chrome.runtime.lastError) {
      throw new Error(chrome.runtime.lastError.message);
    }
  });
}

/**
 * Finds current status of the extension.
 * @param {string} stateKey - the key that the extension state is stored under.
 * @returns {string} the stored extension state
 * @throws {Error} if extension key cannot be retrieved
 * @throws {Error} if extension value is "undefined"
 */
async function getExtensionState(stateKey) {
  const extensionStateValue = getFromLocalStorage(stateKey, (value) => {
    if (chrome.runtime.lastError) {
      throw new Error(chrome.runtime.lastError.message);
    }
  });
  if (extensionStateValue == undefined) {
    throw new Error("extensionStateValue is undefined.");
  } else {
    console.log(extensionStateValue);
    return extensionStateValue;
  }
}

/**
 * Changes extension appearance to "ON"
 */
async function setAppearanceToOn() {
  await chrome.action.setBadgeBackgroundColor({
    color: "#008000",
  });

  await chrome.action.setBadgeText({
    text: "ON",
  });
}

/**
 * Changes extension appearance to "OFF"
 */
async function setAppearenceToOff() {
  await chrome.action.setBadgeBackgroundColor({
    color: "#F00",
  });

  await chrome.action.setBadgeText({
    text: "OFF",
  });
}

/**
 * Inserts custom CSS script from center.css into page
 */
async function insertCustomCSS() {
  await chrome.scripting.insertCSS({
    target: {
      tabId: activeTabId,
    },
    files: ["css/center.css"],
  });
}

/**
 * Removes custom CSS script from center.css from page
 */
async function removeCustomCSS() {
  await chrome.scripting.removeCSS({
    target: {
      tabId: activeTabId,
    },
    files: ["css/center.css"],
  });
}
//
//TOP-LEVEL LISTENER DECLARATIONS

/* onInstalled
 * Handle the initial state
 * set the badge text to off
 * set intial extensionStatus value
 */
chrome.runtime.onInstalled.addListener(() => {
  chrome.action.setBadgeText({
    text: "OFF",
  });

  chrome.action.setBadgeBackgroundColor({
    color: "#F00",
  });
});

/* command registration
 * these are declared in the manifest.json
 * this logic registers all declared commands
 */
chrome.commands.onCommand.addListener((command) => {
  console.log(`Command: ${command}`);
});

/* onClicked
 * this is called when the extension is clicked
 */
chrome.action.onClicked.addListener(() => {
  onClick();
});
//ONCLICK EVENT HANDLER
//HANDLES ALL ONCLICK LOGIC
async function onClick() {
  //I need to inject a content-script here, maybe with messaging?
  //But this completely circumvents the issues I was dealing with, with local storage.
  //I can just assign a custom class, and check the DOM for said class on click...
  //Issue is actually getting ACCESS to the DOM, need a content-script, as I said...
  //Can be assigned from manifest; but not sure how to actually call.
  if (document.body.classList.contains("doc-easy-styles-have-been-loaded")) {
    setAppearenceToOff();
    removeCustomCSS();
  } else {
    setAppearanceToOn();
    insertCustomCSS();
  }
}
