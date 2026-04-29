// content.js — intercepta e injeta activeName

let activeName = null;
let enabled = true;
let sendIntercepted = false;

function loadState() {
  chrome.storage.local.get(['activeName', 'enabled'], (data) => {
    activeName = data.activeName || null;
    enabled = data.enabled !== false;
  });
}

loadState();

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'STATE_UPDATED') loadState();
});

function applyPrefix(inputEl) {
  if (!enabled || !activeName) return;

  const current = inputEl.innerText || '';
  if (current.trim() === '' || current.startsWith(`${activeName}:/n`)) return;

  inputEl.focus();

  const selection = window.getSelection();
  const range = document.createRange();
  range.setStart(inputEl.firstChild || inputEl, 0);
  range.collapse(true);
  selection.removeAllRanges();
  selection.addRange(range);

  document.execCommand('insertText', false, `*${activeName}:*`);

  inputEl.dispatchEvent(new KeyboardEvent('keydown',  { key: 'Enter', code: 'Enter', shiftKey: true, bubbles: true }));
  inputEl.dispatchEvent(new KeyboardEvent('keypress', { key: 'Enter', code: 'Enter', shiftKey: true, bubbles: true }));
  inputEl.dispatchEvent(new KeyboardEvent('keyup',    { key: 'Enter', code: 'Enter', shiftKey: true, bubbles: true }));
}

function handleSend(inputEl) {
  if (sendIntercepted) return;
  sendIntercepted = true;
  applyPrefix(inputEl);
  setTimeout(() => { sendIntercepted = false; }, 100);
}

function getInputBox() {
  return document.querySelector(
    '[data-testid="conversation-compose-box-input"], ' +
    'footer [contenteditable="true"], ' +
    'div[role="textbox"][data-tab="10"], ' +
    'div[role="textbox"][data-lexical-editor="true"]'
  );
}

function attachSendButton(inputEl) {
  const sendBtn = document.querySelector(
    '[data-testid="send"], ' +
    'button[aria-label="Enviar"], ' +
    'button[aria-label="Send"], ' +
    'span[data-testid="send"]'
  );
  if (sendBtn && !sendBtn._nameTagAttached) {
    sendBtn._nameTagAttached = true;
    sendBtn.addEventListener('click', () => handleSend(inputEl), true);
  }
}

function attachListeners() {
  const inputEl = getInputBox();
  if (!inputEl || inputEl._nameTagAttached) return;
  inputEl._nameTagAttached = true;

  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) handleSend(inputEl);
  }, true);

  attachSendButton(inputEl);
}

// Re-check send button periodically (WhatsApp re-renders it)
setInterval(() => {
  const inputEl = getInputBox();
  if (inputEl) attachSendButton(inputEl);
}, 1500);

const observer = new MutationObserver(attachListeners);
observer.observe(document.body, { childList: true, subtree: true });

attachListeners();
