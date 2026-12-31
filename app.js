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