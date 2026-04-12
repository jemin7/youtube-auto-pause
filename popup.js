const toggle = document.getElementById("toggle");
const statusText = document.getElementById("status-text");
const videoCount = document.getElementById("video-count");
const statState = document.getElementById("stat-state");

function setUI(enabled) {
  toggle.checked = enabled;

  if (enabled) {
    statusText.textContent = "Active — pauses on tab switch";
    statusText.className = "toggle-desc state-active";
    statState.textContent = "ON";
    statState.className = "stat-value state-active";
  } else {
    statusText.textContent = "Disabled — videos play normally";
    statusText.className = "toggle-desc state-inactive";
    statState.textContent = "OFF";
    statState.className = "stat-value state-disabled";
  }
}

async function sendToYouTubeTab(message) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.url?.includes("youtube.com")) return null;

  try {
    return await chrome.tabs.sendMessage(tab.id, message);
  } catch {
    return null;
  }
}

async function init() {
  const { enabled = true } = await chrome.storage.sync.get("enabled");
  setUI(enabled);

  const status = await sendToYouTubeTab({ type: "GET_STATUS" });
  if (status) {
    videoCount.textContent = status.videoCount;
    setUI(status.enabled);
  } else {
    videoCount.textContent = "—";
  }
}

toggle.addEventListener("change", async () => {
  const enabled = toggle.checked;
  setUI(enabled);

  await chrome.storage.sync.set({ enabled });

  await sendToYouTubeTab({ type: "SET_ENABLED", enabled });
});

init();
