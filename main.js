// ─── DOM refs ───
const input = document.getElementById('input');
const list = document.getElementById('menu-list');
const counter = document.getElementById('counter');
const clearAllBtn = document.getElementById('clear');
const toggleAllLink = document.getElementById('toggle-all');
const markAllContainer = document.getElementById('mark-all');

// ─── storage key ───
const STORAGE_KEY = 'todos_data';

// ─── read / write ───
function loadTodos() {
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

function saveTodos(todos) {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

// ─── generate short id ───
function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// ─── add todo ───
function addTodo(text) {
    const todos = loadTodos();
    todos.push({ id: uid(), text: text.trim(), completed: false });
    saveTodos(todos);
    render();
}

// ─── toggle completed ───
function toggleCompleted(id) {
    const todos = loadTodos();
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos(todos);
        render();
    }
}

// ─── delete single ───
function deleteTodo(id) {
    let todos = loadTodos();
    todos = todos.filter(t => t.id !== id);
    saveTodos(todos);
    render();
}

// ─── edit todo text ───
function editTodo(id, newText) {
    const trimmed = newText.trim();
    if (!trimmed) {
        deleteTodo(id);
        return;
    }
    const todos = loadTodos();
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.text = trimmed;
        saveTodos(todos);
        render();
    }
}

// ─── clear all ───
function clearAll() {
    if (list.children.length === 0) return;
    if (!confirm('Delete all todos?')) return;
    saveTodos([]);
    render();
}

// ─── toggle all ───
function toggleAll() {
    const todos = loadTodos();
    if (todos.length === 0) return;
    const allCompleted = todos.every(t => t.completed);
    todos.forEach(t => { t.completed = !allCompleted; });
    saveTodos(todos);
    render();
}

// ─── render ───
function render() {
    const todos = loadTodos();
    const incomplete = todos.filter(t => !t.completed);
    const completeCount = todos.length - incomplete.length;

    // update counter
    counter.textContent = incomplete.length;

    // update "mark all" icon
    if (todos.length > 0 && incomplete.length === 0) {
        toggleAllLink.classList.add('checked');
    } else {
        toggleAllLink.classList.remove('checked');
    }

    // clear list
    list.innerHTML = '';

    if (todos.length === 0) {
        // empty state
        const emptyLi = document.createElement('li');
        emptyLi.className = 'task';
        emptyLi.style.cssText = 'color:#999; font-style:italic; border:none; padding:8px 0;';
        emptyLi.textContent = 'write your first task and hit Enter';
        list.appendChild(emptyLi);
        return;
    }

    // build items
    todos.forEach(todo => {
        const li = document.createElement('li');
        li.className = 'task';
        if (todo.completed) li.classList.add('completed');
        li.dataset.id = todo.id;

        // checkbox icon
        const checkLink = document.createElement('a');
        checkLink.href = '#';
        checkLink.className = 'icon-checkbox' + (todo.completed ? ' checked' : '');
        checkLink.setAttribute('aria-label', todo.completed ? 'Uncheck' : 'Check');
        checkLink.addEventListener('click', (e) => {
            e.preventDefault();
            toggleCompleted(todo.id);
        });

        // text paragraph
        const textP = document.createElement('p');
        textP.className = 'todo-text';
        textP.textContent = todo.text;

        // edit input (hidden by default)
        const editInput = document.createElement('input');
        editInput.type = 'text';
        editInput.className = 'editTaskView';
        editInput.value = todo.text;

        // delete icon
        const delLink = document.createElement('a');
        delLink.href = '#';
        delLink.className = 'icon-delete';
        delLink.setAttribute('aria-label', 'Delete');
        delLink.addEventListener('click', (e) => {
            e.preventDefault();
            deleteTodo(todo.id);
        });

        li.appendChild(checkLink);
        li.appendChild(textP);
        li.appendChild(editInput);
        li.appendChild(delLink);

        // ─── double-click to edit ───
        let dblClickTimer = null;
        li.addEventListener('dblclick', (e) => {
            // ignore if clicking on delete or checkbox
            if (e.target.closest('.icon-delete') || e.target.closest('.icon-checkbox')) return;
            // enter edit mode
            li.classList.add('editing');
            editInput.focus();
            editInput.select();
        });

        // finish editing on blur
        editInput.addEventListener('blur', () => {
            if (li.classList.contains('editing')) {
                li.classList.remove('editing');
                const newText = editInput.value.trim();
                if (newText !== todo.text) {
                    editTodo(todo.id, newText);
                } else {
                    // re-render to reset input value
                    render();
                }
            }
        });

        // finish editing on Enter
        editInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                editInput.blur();
            }
            if (e.key === 'Escape') {
                editInput.value = todo.text;
                li.classList.remove('editing');
                render();
            }
        });

        list.appendChild(li);
    });
}

// ─── handle Enter key ───
input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        const text = input.value.trim();
        if (text) {
            addTodo(text);
            input.value = '';
        }
    }
});

// ─── button listeners ───
clearAllBtn.addEventListener('click', clearAll);
markAllContainer.addEventListener('click', (e) => {
    e.preventDefault();
    toggleAll();
});

// ─── initial render ───
render();