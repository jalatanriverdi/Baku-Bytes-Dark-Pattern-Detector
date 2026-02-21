/**
 * Background service worker. Can be used for API calls (e.g. LLM) or storage.
 */

chrome.runtime.onInstalled.addListener(() => {
  console.log('Dark Pattern Detector installed');
});
