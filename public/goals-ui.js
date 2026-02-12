const apiBase = '/api/goals';

const els = {
  form: document.querySelector('#goalForm'),
  id: document.querySelector('#goalId'),
  title: document.querySelector('#title'),
  category: document.querySelector('#category'),
  status: document.querySelector('#status'),
  difficulty: document.querySelector('#difficulty'),
  xp: document.querySelector('#xp'),
  submit: document.querySelector('#submitBtn'),
  cancel: document.querySelector('#cancelBtn'),
  tableBody: document.querySelector('#goalsTbody'),
  filterCategory: document.querySelector('#filterCategory'),
  filterStatus: document.querySelector('#filterStatus'),
  search: document.querySelector('#search'),
  message: document.querySelector('#message'),
};

function setMessage(text, kind = 'info') {
  if (!els.message) return;
  els.message.textContent = text;
  els.message.dataset.kind = kind;
  els.message.style.display = text ? 'block' : 'none';
}

function resetForm() {
  els.id.value = '';
  els.form.reset();
  els.status.value = 'active';
  els.difficulty.value = 'medium';
  els.xp.value = '10';
  els.submit.textContent = 'Add Goal';
  els.cancel.style.display = 'none';
}

function readFilters() {
  const params = new URLSearchParams();
  const category = els.filterCategory.value.trim();
  const status = els.filterStatus.value.trim();
  const q = els.search.value.trim();

  if (category) params.set('category', category);
  if (status) params.set('status', status);
  if (q) params.set('q', q);

  params.set('sortBy', 'createdAt');
  params.set('order', 'desc');
  return params;
}

async function loadGoals() {
  try {
    setMessage('Loading...', 'info');
    const params = readFilters();
    const res = await fetch(`${apiBase}?${params.toString()}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error || 'Failed to load');
    renderGoals(Array.isArray(data) ? data : []);
    setMessage('', 'info');
  } catch (e) {
    setMessage(String(e.message || e), 'error');
  }
}

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmtDate(d) {
  if (!d) return '';
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return '';
  return dt.toLocaleString();
}

function renderGoals(goals) {
  els.tableBody.innerHTML = '';
  for (const g of goals) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${esc(g.title)}</td>
      <td>${esc(g.category)}</td>
      <td>${esc(g.status)}</td>
      <td>${esc(g.difficulty)}</td>
      <td>${esc(g.xp)}</td>
      <td>${esc(fmtDate(g.createdAt))}</td>
      <td class="actions-cell">
        <button class="btn-sm" data-action="edit" data-id="${esc(g._id)}">Edit</button>
        <button class="btn-sm danger" data-action="del" data-id="${esc(g._id)}">Delete</button>
      </td>
    `;
    els.tableBody.appendChild(tr);
  }
}

async function createGoal(payload) {
  const res = await fetch(apiBase, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error || 'Create failed');
  return data;
}

async function updateGoal(id, payload) {
  const res = await fetch(`${apiBase}/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error || 'Update failed');
  return data;
}

async function deleteGoal(id) {
  const res = await fetch(`${apiBase}/${encodeURIComponent(id)}`, { method: 'DELETE' });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error || 'Delete failed');
  return data;
}

async function fetchGoal(id) {
  const res = await fetch(`${apiBase}/${encodeURIComponent(id)}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error || 'Fetch failed');
  return data;
}

els.form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    title: els.title.value.trim(),
    category: els.category.value.trim(),
    status: els.status.value.trim() || 'active',
    difficulty: els.difficulty.value.trim() || 'medium',
    xp: Number(els.xp.value),
  };

  try {
    setMessage('', 'info');
    const id = els.id.value.trim();
    if (id) {
      await updateGoal(id, payload);
      setMessage('Goal updated.', 'success');
    } else {
      await createGoal(payload);
      setMessage('Goal created.', 'success');
    }
    resetForm();
    await loadGoals();
  } catch (e2) {
    setMessage(String(e2.message || e2), 'error');
  }
});

els.cancel.addEventListener('click', (e) => {
  e.preventDefault();
  resetForm();
  setMessage('', 'info');
});

els.tableBody.addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  const id = btn.dataset.id;

  try {
    if (action === 'del') {
      if (!confirm('Delete this goal?')) return;
      await deleteGoal(id);
      setMessage('Goal deleted.', 'success');
      await loadGoals();
      return;
    }

    if (action === 'edit') {
      const g = await fetchGoal(id);
      els.id.value = g._id;
      els.title.value = g.title || '';
      els.category.value = g.category || '';
      els.status.value = g.status || 'active';
      els.difficulty.value = g.difficulty || 'medium';
      els.xp.value = String(g.xp ?? 10);
      els.submit.textContent = 'Update Goal';
      els.cancel.style.display = 'inline-block';
      setMessage('Editing mode: update and submit.', 'info');
    }
  } catch (e3) {
    setMessage(String(e3.message || e3), 'error');
  }
});

let filterTimeout;
function debouncedLoad() {
  clearTimeout(filterTimeout);
  filterTimeout = setTimeout(loadGoals, 200);
}

els.filterCategory.addEventListener('input', debouncedLoad);
els.filterStatus.addEventListener('change', debouncedLoad);
els.search.addEventListener('input', debouncedLoad);

resetForm();
loadGoals();
