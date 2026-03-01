const STORAGE_KEY = 'lumipad-todos';

let todos = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
let filter = 'all';

const form = document.getElementById('addForm');
const input = document.getElementById('taskInput');
const list = document.getElementById('taskList');
const countEl = document.getElementById('itemCount');
const emptyState = document.getElementById('emptyState');
const clearBtn = document.getElementById('clearCompleted');
const filterBtns = document.querySelectorAll('.filter-btn');

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function render() {
  const visible = todos.filter(t => {
    if (filter === 'active') return !t.done;
    if (filter === 'completed') return t.done;
    return true;
  });

  list.innerHTML = '';

  visible.forEach(todo => {
    const li = document.createElement('li');
    li.className = 'task-item' + (todo.done ? ' completed' : '');
    li.innerHTML = `
      <input type="checkbox" class="task-checkbox" ${todo.done ? 'checked' : ''} aria-label="Toggle task">
      <label class="task-label">${escapeHtml(todo.text)}</label>
      <button class="delete-btn" aria-label="Delete task">&times;</button>
    `;

    li.querySelector('.task-checkbox').addEventListener('change', () => toggle(todo.id));
    li.querySelector('.task-label').addEventListener('click', () => toggle(todo.id));
    li.querySelector('.delete-btn').addEventListener('click', () => remove(todo.id));

    list.appendChild(li);
  });

  const activeCount = todos.filter(t => !t.done).length;
  countEl.textContent = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;

  const hasAny = todos.length > 0;
  const hasVisible = visible.length > 0;
  emptyState.style.display = hasAny && !hasVisible ? 'block' : (!hasAny ? 'block' : 'none');
  emptyState.textContent = hasAny ? 'No tasks match this filter.' : 'No tasks yet. Add one above!';
  document.getElementById('listFooter').style.display = hasAny ? 'flex' : 'none';
}

function escapeHtml(str) {
  const d = document.createElement('div');
  d.appendChild(document.createTextNode(str));
  return d.innerHTML;
}

function add(text) {
  todos.push({ id: Date.now(), text: text.trim(), done: false });
  save();
  render();
}

function toggle(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) { todo.done = !todo.done; save(); render(); }
}

function remove(id) {
  todos = todos.filter(t => t.id !== id);
  save();
  render();
}

form.addEventListener('submit', e => {
  e.preventDefault();
  const text = input.value.trim();
  if (text) { add(text); input.value = ''; }
});

clearBtn.addEventListener('click', () => {
  todos = todos.filter(t => !t.done);
  save();
  render();
});

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filter = btn.dataset.filter;
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    render();
  });
});

render();
