const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');

const API_URL = "http://127.0.0.1:5000/tasks";

// Function to create a new task element
function createNewTask(task) {
    const li = document.createElement('li');
    li.className = 'task-item';
    
    // Check if the task is completed and apply the style
    if (task.completed) {
        li.classList.add('completed');
    }

    li.innerHTML = `
        <div class="task-content">
            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
            <span class="task-text">${task.title}</span>
        </div>
        <button class="action-btn delete-btn">
            <i class="fas fa-trash-alt"></i>
        </button>
    `;

    // Add event listeners to the new buttons
    const checkbox = li.querySelector('.task-checkbox');
    const deleteBtn = li.querySelector('.delete-btn');

    checkbox.addEventListener('change', () => {
        toggleTaskCompletion(task.id, checkbox.checked);
    });

    deleteBtn.addEventListener('click', () => {
        deleteTask(task.id);
    });
    
    return li;
}

// Fetches all tasks from the backend and renders them
async function fetchTasks() {
    try {
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error('Failed to fetch tasks');
        const tasks = await res.json();
        
        taskList.innerHTML = "";
        tasks.forEach(task => {
            const newTaskElement = createNewTask(task);
            taskList.appendChild(newTaskElement);
        });
    } catch (error) {
        console.error("Error fetching tasks:", error);
    }
}

// Adds a new task to the backend
async function addTask() {
    const title = taskInput.value.trim();
    if (!title) return;

    try {
        await fetch(API_URL, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({ title, completed: false })
        });
        taskInput.value = "";
        fetchTasks();
    } catch (error) {
        console.error("Error adding task:", error);
    }
}

// Toggles the completion status of a task
async function toggleTaskCompletion(id, completed) {
    try {
        await fetch(`${API_URL}/${id}`, {
            method: "PATCH",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({ completed })
        });
        fetchTasks();
    } catch (error) {
        console.error("Error toggling task completion:", error);
    }
}

// Deletes a task from the backend
async function deleteTask(id) {
    try {
        await fetch(`${API_URL}/${id}`, { method: "DELETE" });
        fetchTasks();
    } catch (error) {
        console.error("Error deleting task:", error);
    }
}

// Event listener for adding a new task
addTaskBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTask();
    }
});

// Initial fetch of tasks when the page loads
document.addEventListener('DOMContentLoaded', fetchTasks);
