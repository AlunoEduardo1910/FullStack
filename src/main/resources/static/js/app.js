// app.js - frontend simples para API /api/tasks
// Assumptions: API base URL
const API_BASE = '/api/tasks'; // se rodando local separado: 'http://localhost:8080/api/tasks'
/* ---------- Helpers ---------- */
const qs = s => document.querySelector(s);
const qsa = s => Array.from(document.querySelectorAll(s));
/* ---------- UI elements ---------- */
const taskForm = qs('#taskForm');
const titleInput = qs('#title');
const descInput = qs('#description');
const tasksList = qs('#tasksList');
const searchInput = qs('#search');
const filterAllBtn = qs('#filterAll');
const filterOpenBtn = qs('#filterOpen');
const filterDoneBtn = qs('#filterDone');
const modal = qs('#modal');
const closeModalBtn = qs('#closeModal');
const editForm = qs('#editForm');
const editTitle = qs('#editTitle');
const editDesc = qs('#editDescription');
const cancelEditBtn = qs('#cancelEdit');
let tasks = []; // cache
let currentFilter = 'all'; // 'all' | 'open' | 'done'
let editingTaskId = null;
/* ---------- Fetch operations ---------- */
async function apiGetAll() {
    const res = await fetch(API_BASE);
    if (!res.ok) throw new Error('Falha ao obter tarefas');
    return res.json();
}
async function apiCreate(payload) {
    const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'unknown' }));
        throw err;
    }
    return res.json();
}
async function apiUpdate(id, payload) {
    const res = await fetch(`${API_BASE}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Falha ao atualizar');
    return res.json();
}
async function apiDelete(id) {
    const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Falha ao deletar');
    return;
}
async function apiToggle(id) {
    const res = await fetch(`${API_BASE}/${id}/toggle`, { method: 'PATCH' });
    if (!res.ok) throw new Error('Falha ao alternar status');
    return res.json();
}
/* ---------- Rendering ---------- */
function renderTasks() {
    const q = searchInput.value.trim().toLowerCase();
    const filtered = tasks.filter(t => {
        if (currentFilter === 'open' && t.completed) return false;
        if (currentFilter === 'done' && !t.completed) return false;
        if (q && !t.title.toLowerCase().includes(q)) return false;
        return true;
    });
    tasksList.innerHTML = filtered.map(t => taskCardHtml(t)).join('');
    attachTaskListeners();
}
function taskCardHtml(t) {
    const doneClass = t.completed ? 'done' : '';
    const createdAt = t.createdAt ? new Date(t.createdAt).toLocaleString() : '';
    return `
<article class="task ${doneClass}" data-id="${t.id}">
<div class="left">
<div class="title">
${t.completed ? '<span class="tag">OK</span>' : ''}
<div>${escapeHtml(t.title)}</div>
</div>
<div class="meta">${escapeHtml(t.description || '')}</div>
<div class="meta" style="margin-top:6px"><small>${createdAt}</small></div>
</div>
<div class="actions">
<button class="small-btn btn-edit">Editar✏️</button>
<button class="small-btn btn-complete">${t.completed ? 'Desmarcar🔄' : 'Concluir☑️'}</button>
<button class="small-btn btn-delete" style="color: #ffb4b4">Deletar🗑️</button>
</div>
</article>
`;
}
/* simple escaping */
function escapeHtml(str = '') {
    return str.replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}
/* ---------- Events ---------- */
async function loadAndRender() {
    try {
        tasks = await apiGetAll();
        renderTasks();
    } catch (err) {
        console.error(err);
        alert('Erro ao carregar tarefas. Veja o console.');
    }
}
taskForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const payload = {
        title: titleInput.value.trim(),
        description: descInput.value.trim()
    };
    if (!payload.title) {
        alert('Título é obrigatório.');
        return;
    }
    try {
        const created = await apiCreate(payload);
        tasks.unshift(created); // mostra no topo
        renderTasks();
        taskForm.reset();
    } catch (err) {
        console.error(err);
        const message = (err && err.title) ? err.title : (err.error || 'Erro ao criar tarefa');
        alert(message);
    }
});
function attachTaskListeners() {
    qsa('.task').forEach(el => {
        const id = el.dataset.id;
        el.querySelector('.btn-delete').onclick = async () => {
            if (!confirm('Deletar essa tarefa?')) return;
            try {
                await apiDelete(id);
                tasks = tasks.filter(t => String(t.id) !== String(id));
                renderTasks();
            } catch (err) { console.error(err); alert('Falha ao deletar'); }
        };
        el.querySelector('.btn-edit').onclick = () => {
            const task = tasks.find(t => String(t.id) === String(id));
            if (!task) return;
            editingTaskId = id;
            editTitle.value = task.title;
            editDesc.value = task.description || '';
            openModal();
        };
        el.querySelector('.btn-complete').onclick = async () => {
            const updated = await apiToggle(id);
            tasks = tasks.map(t => String(t.id) === String(id) ? updated : t);
            renderTasks();
        };
    });
}
/* filters */
filterAllBtn.onclick = () => { setFilter('all'); }
filterOpenBtn.onclick = () => { setFilter('open'); }
filterDoneBtn.onclick = () => { setFilter('done'); }
searchInput.oninput = () => renderTasks();
function setFilter(f) {
    currentFilter = f;
    qsa('.filter').forEach(b => b.classList.remove('active'));
    if (f === 'all') filterAllBtn.classList.add('active');
    if (f === 'open') filterOpenBtn.classList.add('active');
    if (f === 'done') filterDoneBtn.classList.add('active');
    renderTasks();
}
/* modal handlers */
function openModal() { modal.classList.remove('hidden'); editTitle.focus(); }
function closeModal() { modal.classList.add('hidden'); editingTaskId = null; editForm.reset(); }
closeModalBtn.onclick = closeModal;
cancelEditBtn.onclick = closeModal;
modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
editForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    if (!editingTaskId) return;
    const payload = {
        title: editTitle.value.trim(),
        description: editDesc.value.trim()
    };
    if (!payload.title) { alert('Título é obrigatório'); return; }
    try {
        const updated = await apiUpdate(editingTaskId, payload);
        tasks = tasks.map(t => String(t.id) === String(editingTaskId) ? updated : t);
        renderTasks();
        closeModal();
    } catch (err) {
        console.error(err);
        alert('Falha ao atualizar');
    }
});
/* ---------- Start ---------- */
loadAndRender();