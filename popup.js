// Popup: sends the request to the background worker and shows its progress.
// The real work runs in background.js so it keeps going if the popup closes.

const statusEl = document.getElementById('status');
const printBtn = document.getElementById('print');
const duplexBox = document.getElementById('duplex');

function setStatus(text, isError = false) {
  statusEl.textContent = text;
  statusEl.classList.toggle('error', isError);
}

// Remember the double-sided choice between uses.
chrome.storage.local.get({ duplex: true }).then(({ duplex }) => (duplexBox.checked = duplex));
duplexBox.addEventListener('change', () => chrome.storage.local.set({ duplex: duplexBox.checked }));

chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.type === 'progress') setStatus(msg.text);
});

printBtn.addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab) return setStatus('No active tab found.', true);

  printBtn.disabled = true;
  setStatus('Starting…');
  const result = await chrome.runtime.sendMessage({ type: 'generate', tabId: tab.id, duplex: duplexBox.checked });
  printBtn.disabled = false;

  if (result?.ok) setStatus(result.message);
  else setStatus(result?.error || 'Something went wrong.', true);
});
