/* Week 02 - Smart Study & Task Dashboard (functional)
ES6+ | DOM events | arrays map/filter | CRUD | localStorage
fetch/HTTP via a SECURE PROXY (never an API key in frontend code) */
'use strict';
/* ---------- Config: change only the proxy URL, NEVER paste a key here ---------- */
const AI_PROXY_URL = '/api/ai/chat'; // instructor-provided secure proxy
/* ---------- DOM hooks (the Week 01 ids are reused on purpose) ---------- */
const $ = (s) => document.querySelector(s);
const form = $('#task-form');
const nameInput = $('#task-name');
const dueInput = $('#due-date');
const priorityInput = $('#priority');
const submitBtn = $('#submit-btn');
const formHeading = $('#form-heading');
const cancelEditBtn = $('#cancel-edit');
const taskList = $('#task-list');
const emptyState = $('#empty-state');
const searchInput = $('#search-input');
const priorityFilter = $('#priority-filter');
const notesBox = $('#study-notes');
const notesStatus = $('#notes-status');
/* ---------- State + localStorage ---------- */
const TASKS_KEY = 'sst_tasks_v2';
const NOTES_KEY = 'sst_notes_v2';
const seedTasks = () => ([
{ id: crypto.randomUUID(), title: 'Read ES6+ concepts', due: '2026-12-30', priority: 'Medium', 
done: true },
{ id: crypto.randomUUID(), title: 'Build CRUD for tasks', due: '2026-12-31', priority: 'High', 
done: false },
{ id: crypto.randomUUID(), title: 'Integrate AI (summary/quiz/plan)', due: '2026-12-31', 
priority: 'Medium', done: false },
{ id: crypto.randomUUID(), title: 'Deploy to GitHub Pages', due: '2026-12-31', priority: 'Low', 
done: true },
]);
function loadTasks() {
try {
const raw = localStorage.getItem(TASKS_KEY);
if (!raw) return seedTasks();               
// first run: helpful examples
const parsed = JSON.parse(raw);
return Array.isArray(parsed) ? parsed : [];
} catch {
return [];                                    
}
// corrupted storage -> start clean
}
function saveTasks() {
localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}
let tasks = loadTasks();
let editingId = null;              
let statusFilter = 'all';          
let aiMode = 'summary';            
// null = adding, otherwise the id being edited
// 'all' | 'pending' | 'completed'
// 'summary' | 'quiz' | 'study-plan'
/* ---------- Filtering: one place, array.filter() ---------- */
function visibleTasks() {
const q = searchInput.value.trim().toLowerCase();
return tasks.filter((t) => {
const okStatus = statusFilter === 'all' || (statusFilter === 'completed' ? t.done : !t.done);
const okPriority = priorityFilter.value === 'all' || t.priority === priorityFilter.value;
const okSearch = !q || t.title.toLowerCase().includes(q);
return okStatus && okPriority && okSearch;
});
}
/* ---------- Render: state -> DOM (rebuilt on every change) ---------- */
const priorityBadge = { High: 'b-high', Medium: 'b-med', Low: 'b-low' };
function renderTasks() {
const list = visibleTasks();
taskList.innerHTML = '';
list.forEach((task) => {
const li = document.createElement('li');
li.className = 'task' + (task.done ? ' done' : '');
const checkbox = document.createElement('input');
checkbox.type = 'checkbox';
checkbox.checked = task.done;
checkbox.setAttribute('aria-label', `Mark "${task.title}" ${task.done ? 'pending' : 
'completed'}`);
checkbox.addEventListener('change', () => toggleTask(task.id));
const body = document.createElement('div');
body.className = 't';
const title = document.createElement('b');
title.textContent = task.title;               
const meta = document.createElement('small');
// textContent, never innerHTML with user text
meta.textContent = `
📅
 Due: ${task.due || '—'}`;
body.append(title, meta);
const badge = document.createElement('span');
badge.className = 'badge ' + (task.done ? 'b-done' : priorityBadge[task.priority] || 'b
med');
badge.textContent = task.done ? 'Completed' : task.priority;
const editBtn = document.createElement('button');
editBtn.type = 'button'; editBtn.className = 'icon-btn'; editBtn.textContent = '
✏
';
editBtn.setAttribute('aria-label', `Edit ${task.title}`);
editBtn.addEventListener('click', () => startEdit(task.id));
const delBtn = document.createElement('button');
delBtn.type = 'button'; delBtn.className = 'icon-btn'; delBtn.textContent = '
🗑
';
delBtn.setAttribute('aria-label', `Delete ${task.title}`);
delBtn.addEventListener('click', () => deleteTask(task.id));
li.append(checkbox, body, badge, editBtn, delBtn);
taskList.appendChild(li);
});
emptyState.hidden = list.length !== 0;
renderProgress();
}
/* ---------- Progress: donut + priority bars computed from the same state ---------- */
function renderProgress() {
const total = tasks.length;
const done = tasks.filter((t) => t.done).length;
const pct = total ? Math.round((done / total) * 100) : 0;
$('#task-count').textContent = total;
$('#count-all').textContent = total;
$('#count-pending').textContent = total - done;
$('#count-completed').textContent = done;
$('#legend-completed').textContent = done;
$('#legend-pending').textContent = total - done;
$('#legend-total').textContent = total;
$('#progress-percent').textContent = `${pct}%`;
$('#progress-text').textContent = `${done} of ${total} tasks completed`;
$('#progress-donut').style.background =
`conic-gradient(#16a34a 0% ${pct}%, #dbeafe ${pct}% 100%)`;
const pending = tasks.filter((t) => !t.done);
const byPriority = (p) => pending.filter((t) => t.priority === p).length;
const max = Math.max(1, byPriority('High'), byPriority('Medium'), byPriority('Low'));
for (const p of ['High', 'Medium', 'Low']) {
const n = byPriority(p);
$(`#num-${p.toLowerCase()}`).textContent = n;
$(`#bar-${p.toLowerCase()}`).style.width = `${(n / max) * 100}%`;
}
}