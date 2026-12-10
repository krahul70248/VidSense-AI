chrome.action.onClicked.addListener(async tab => {
  if (tab.id == null || tab.windowId == null) return;
  // Open while the explicit action gesture is active.
  try {
    await chrome.sidePanel.open({windowId: tab.windowId});
    await chrome.storage.session.set({["target:"+tab.windowId]: tab.id});
  } catch (error) { console.warn("VidSense panel could not open", error); }
});
chrome.tabs.onRemoved.addListener(async id => {
  const values = await chrome.storage.session.get(null);
  const keys = Object.keys(values).filter(k => k.startsWith("target:") && values[k] === id);
  if (keys.length) await chrome.storage.session.remove(keys);
});
