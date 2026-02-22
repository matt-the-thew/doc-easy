async function getCurrentTab() {
  let queryOptions = { active: true, currentWindow: true };
  let [tab] = await chrome.tabs.query(queryOptions);
  console.log(tab);
  return tab;
}

async function onClick() {
  const activeTabObject = await getCurrentTab();

  const currentBadgeText = await chrome.action.getBadgeText({
    tabId: activeTabObject.id,
  });
  console.log(`badge text is ${currentBadgeText}`);

  if (currentBadgeText == "OFF") {
    await chrome.action.setBadgeBackgroundColor({
      color: "#008000",
    });

    await chrome.action.setBadgeText({
      text: "ON",
    });

    await chrome.scripting.insertCSS({
      target: {
        tabId: activeTabObject.id,
      },
      files: ["css/center.css"],
    });
  } else if (currentBadgeText == "ON") {
    await chrome.action.setBadgeBackgroundColor({
      color: "#F00",
    });

    await chrome.action.setBadgeText({
      text: "OFF",
    });

    await chrome.scripting.removeCSS({
      target: {
        tabId: activeTabObject.id,
      },
      files: ["css/center.css"],
    });
  }
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.action.setBadgeText({
    text: "OFF",
  });

  chrome.action.setBadgeBackgroundColor({
    color: "#F00",
  });
});

chrome.commands.onCommand.addListener((command) => {
  console.log(`Command: ${command}`);
});

chrome.action.onClicked.addListener(() => {
  onClick();
});
