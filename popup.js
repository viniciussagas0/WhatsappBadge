// popup.js

const nameInput = document.getElementById('name-input');
const btnAdd = document.getElementById('btn-add');
const namesList = document.getElementById('names-list');
const toggleEnabled = document.getElementById('toggle-enabled');
const activeNameDisplay = document.getElementById('active-name-display');
const toast = document.getElementById('toast');

let toastTimer = null;

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
}

function getState(cb) {
  chrome.storage.local.get(['names', 'activeName', 'enabled'], (data) => {
    cb({
      names: data.names || [],
      activeName: data.activeName || null,
      enabled: data.enabled !== false,
    });
  });
}

function setState(patch, cb) {
  chrome.storage.local.set(patch, cb);
}

function notifyContentScript() {
  chrome.tabs.query({ url: 'https://web.whatsapp.com/*' }, (tabs) => {
    tabs.forEach(tab => {
      chrome.tabs.sendMessage(tab.id, { type: 'STATE_UPDATED' }).catch(() => {});
    });
  });
}

function render(state) {
  // Toggle
  toggleEnabled.checked = state.enabled;
  activeNameDisplay.textContent = state.activeName
    ? (state.enabled ? `${state.activeName}:` : '—')
    : '—';

  // List
  namesList.innerHTML = '';
  if (state.names.length === 0) {
    namesList.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🏷️</div>
        Nenhum nome cadastrado ainda.<br/>Adicione um nome acima.
      </div>`;
    return;
  }

  state.names.forEach(name => {
    const isActive = name === state.activeName;
    const item = document.createElement('div');
    item.className = 'name-item' + (isActive ? ' active' : '');
    item.innerHTML = `
      <div class="name-radio"><div class="name-radio-dot"></div></div>
      <span class="name-text">${escapeHtml(name)}</span>
      <span class="name-preview">${escapeHtml(name)}:</span>
      <button class="btn-delete" data-name="${escapeHtml(name)}" title="Remover">✕</button>
    `;
    item.addEventListener('click', (e) => {
      if (e.target.closest('.btn-delete')) return;
      selectName(name);
    });
    item.querySelector('.btn-delete').addEventListener('click', (e) => {
      e.stopPropagation();
      deleteName(name, state);
    });
    namesList.appendChild(item);
  });
}

function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function addName() {
  const name = nameInput.value.trim();
  if (!name) return;
  getState(state => {
    if (state.names.includes(name)) {
      showToast('Nome já existe!');
      return;
    }
    const names = [...state.names, name];
    const activeName = state.activeName || name;
    setState({ names, activeName }, () => {
      nameInput.value = '';
      getState(render);
      notifyContentScript();
      showToast(`"${name}" adicionado ✓`);
    });
  });
}

function selectName(name) {
  setState({ activeName: name }, () => {
    getState(render);
    notifyContentScript();
    showToast(`Usando "${name}:" ✓`);
  });
}

function deleteName(name, currentState) {
  const names = currentState.names.filter(n => n !== name);
  const activeName = currentState.activeName === name
    ? (names[0] || null)
    : currentState.activeName;
  setState({ names, activeName }, () => {
    getState(render);
    notifyContentScript();
    showToast(`"${name}" removido`);
  });
}

// Events
btnAdd.addEventListener('click', addName);
nameInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addName();
});

toggleEnabled.addEventListener('change', () => {
  setState({ enabled: toggleEnabled.checked }, () => {
    getState(render);
    notifyContentScript();
    showToast(toggleEnabled.checked ? 'Extensão ativada ✓' : 'Extensão pausada');
  });
});

// Init
getState(render);
