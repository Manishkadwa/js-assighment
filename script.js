// Simple Task Manager
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';
let searchQuery = '';

// DOM Elements
const taskForm = document.getElementById('taskForm');
const taskTitle = document.getElementById('taskTitle');
const taskPriority = document.getElementById('taskPriority');
const tasksList = document.getElementById('tasksList');
const loading = document.getElementById('loading');
const searchInput = document.getElementById('searchInput');
const filterBtns = document.querySelectorAll('.filter-btn');
const exportBtn = document.getElementById('exportBtn');

// Add Task
taskForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const title = taskTitle.value.trim();
    const priority = taskPriority.value;

    if (!title || !priority) return;

    // Show loading
    loading.classList.add('show');

    // Simulate API delay (1.5 seconds)
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Add task
    const newTask = {
        id: Date.now(),
        title: title,
        priority: priority,
        completed: false,
        createdAt: new Date().toLocaleString()
    };

    tasks.push(newTask);
    saveTasks();

    // Reset form
    taskTitle.value = '';
    taskPriority.value = '';
    loading.classList.remove('show');

    // Refresh display
    renderTasks();
    updateStats();
});

// Toggle Task Completion
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        updateStats();
    }
}

// Delete Task
function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
    updateStats();
}

// Search
searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value.toLowerCase();
    renderTasks();
});

// Filter
filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        filterBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        currentFilter = e.target.dataset.filter;
        renderTasks();
    });
});

// Export Tasks
exportBtn.addEventListener('click', () => {
    const dataStr = JSON.stringify(tasks, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tasks-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
});

// Get Filtered Tasks
function getFilteredTasks() {
    let filtered = tasks;

    // Filter by priority
    if (currentFilter !== 'all') {
        filtered = filtered.filter(t => t.priority === currentFilter);
    }

    // Filter by search
    if (searchQuery) {
        filtered = filtered.filter(t => t.title.toLowerCase().includes(searchQuery));
    }

    return filtered;
}

// Render Tasks
function renderTasks() {
    const filtered = getFilteredTasks();

    if (filtered.length === 0) {
        tasksList.innerHTML = '<div class="empty-message">No tasks found.</div>';
        return;
    }

    tasksList.innerHTML = filtered.map(task => `
        <div class="task-item ${task.completed ? 'completed' : ''}">
            <input 
                type="checkbox" 
                class="task-checkbox" 
                ${task.completed ? 'checked' : ''}
                onchange="toggleTask(${task.id})"
            >
            <div class="task-content">
                <div class="task-title">${escapeHtml(task.title)}</div>
                <div class="task-meta">
                    <span class="priority-badge priority-${task.priority}">${task.priority.toUpperCase()}</span>
                    <span>${task.createdAt}</span>
                </div>
            </div>
            <div class="task-actions">
                <button class="btn-delete" onclick="deleteTask(${task.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

// Update Stats
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const score = total === 0 ? 0 : Math.round((completed / total) * 100);

    let status = 'Poor';
    if (score >= 40 && score <= 70) status = 'Average';
    if (score > 70) status = 'Excellent';

    document.getElementById('scorePercentage').textContent = score + '%';
    document.getElementById('scoreStatus').textContent = status;
    document.getElementById('totalTasks').textContent = total;
    document.getElementById('completedTasks').textContent = completed;
}

// Save Tasks to LocalStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initial Render
renderTasks();
updateStats();
