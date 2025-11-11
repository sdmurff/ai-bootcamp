// Task data model and utilities

/**
 * Generates a unique ID for tasks using timestamp and random component
 * @returns {string} Unique task ID
 */
function generateId() {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

/**
 * Validates task text
 * @param {string} text - Task text to validate
 * @returns {Object} Validation result with isValid flag and error message
 */
function validateTaskText(text) {
    if (!text || text.trim().length === 0) {
        return { isValid: false, error: 'Task cannot be empty' };
    }
    if (text.length > 500) {
        return { isValid: false, error: 'Task must be 500 characters or less' };
    }
    return { isValid: true, error: null };
}

// StorageManager Class
class StorageManager {
    constructor(storageKey) {
        this.storageKey = storageKey;
        this.isAvailable = this.checkStorageAvailability();
        this.inMemoryStorage = []; // Fallback for when localStorage is unavailable
    }

    /**
     * Check if localStorage is available
     * @returns {boolean} True if localStorage is available
     */
    checkStorageAvailability() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (error) {
            console.warn('localStorage is not available. Data will not persist.', error);
            return false;
        }
    }

    /**
     * Save tasks to localStorage
     * @param {Array} tasks - Array of task objects to save
     */
    saveTasks(tasks) {
        if (!this.isAvailable) {
            this.inMemoryStorage = tasks;
            return;
        }

        try {
            const jsonData = JSON.stringify(tasks);
            localStorage.setItem(this.storageKey, jsonData);
        } catch (error) {
            if (error.name === 'QuotaExceededError') {
                console.error('Storage quota exceeded. Please delete some tasks.');
                alert('Storage limit reached. Please delete some tasks to continue.');
            } else {
                console.error('Error saving tasks:', error);
            }
        }
    }

    /**
     * Load tasks from localStorage
     * @returns {Array} Array of task objects
     */
    loadTasks() {
        if (!this.isAvailable) {
            return this.inMemoryStorage;
        }

        try {
            const jsonData = localStorage.getItem(this.storageKey);
            if (!jsonData) {
                return [];
            }
            return JSON.parse(jsonData);
        } catch (error) {
            console.error('Error loading tasks. Initializing with empty list.', error);
            return [];
        }
    }

    /**
     * Clear all tasks from storage
     */
    clearAllTasks() {
        if (!this.isAvailable) {
            this.inMemoryStorage = [];
            return;
        }

        try {
            localStorage.removeItem(this.storageKey);
        } catch (error) {
            console.error('Error clearing tasks:', error);
        }
    }
}

// TaskManager Class
class TaskManager {
    constructor(storageManager) {
        this.storageManager = storageManager;
        this.tasks = this.storageManager.loadTasks();
    }

    /**
     * Add a new task
     * @param {string} text - Task text
     * @returns {Object|null} Created task object or null if validation fails
     */
    addTask(text) {
        const validation = validateTaskText(text);
        if (!validation.isValid) {
            return null;
        }

        const task = {
            id: generateId(),
            text: text.trim(),
            completed: false,
            createdAt: Date.now()
        };

        this.tasks.push(task);
        this.storageManager.saveTasks(this.tasks);
        return task;
    }

    /**
     * Get all tasks
     * @returns {Array} Array of all tasks
     */
    getTasks() {
        return this.tasks;
    }

    /**
     * Toggle task completion status
     * @param {string} taskId - ID of task to toggle
     * @returns {boolean} True if task was found and toggled
     */
    toggleTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) {
            return false;
        }

        task.completed = !task.completed;
        this.storageManager.saveTasks(this.tasks);
        return true;
    }

    /**
     * Delete a task
     * @param {string} taskId - ID of task to delete
     * @returns {boolean} True if task was found and deleted
     */
    deleteTask(taskId) {
        const initialLength = this.tasks.length;
        this.tasks = this.tasks.filter(t => t.id !== taskId);

        if (this.tasks.length < initialLength) {
            this.storageManager.saveTasks(this.tasks);
            return true;
        }
        return false;
    }
}

// UIManager Class
class UIManager {
    constructor(taskManager) {
        this.taskManager = taskManager;

        // DOM element references
        this.form = document.getElementById('add-task-form');
        this.input = document.getElementById('task-input');
        this.errorMessage = document.getElementById('error-message');
        this.taskList = document.getElementById('task-list');
        this.emptyState = document.getElementById('empty-state');

        this.init();
    }

    /**
     * Initialize UI manager by setting up event listeners
     */
    init() {
        // Form submission
        this.form.addEventListener('submit', (e) => this.handleAddTask(e));

        // Event delegation for task list
        this.taskList.addEventListener('click', (e) => this.handleTaskListClick(e));

        // Initial render
        this.render();
    }

    /**
     * Handle add task form submission
     * @param {Event} event - Form submit event
     */
    handleAddTask(event) {
        event.preventDefault();

        const text = this.input.value;
        const validation = validateTaskText(text);

        if (!validation.isValid) {
            this.showError(validation.error);
            return;
        }

        const task = this.taskManager.addTask(text);
        if (task) {
            this.clearInput();
            this.clearError();
            this.render();
        }
    }

    /**
     * Handle clicks on task list (toggle and delete)
     * @param {Event} event - Click event
     */
    handleTaskListClick(event) {
        const target = event.target;

        // Handle checkbox toggle
        if (target.classList.contains('task-checkbox')) {
            const taskId = target.dataset.taskId;
            this.handleToggleTask(taskId);
        }

        // Handle delete button
        if (target.classList.contains('btn-delete')) {
            const taskId = target.dataset.taskId;
            this.handleDeleteTask(taskId);
        }
    }

    /**
     * Handle task completion toggle
     * @param {string} taskId - ID of task to toggle
     */
    handleToggleTask(taskId) {
        const success = this.taskManager.toggleTask(taskId);
        if (success) {
            this.render();
        }
    }

    /**
     * Handle task deletion
     * @param {string} taskId - ID of task to delete
     */
    handleDeleteTask(taskId) {
        const success = this.taskManager.deleteTask(taskId);
        if (success) {
            this.render();
        }
    }

    /**
     * Render all tasks to the DOM
     */
    render() {
        const tasks = this.taskManager.getTasks();

        // Clear current list
        this.taskList.innerHTML = '';

        // Show/hide empty state
        if (tasks.length === 0) {
            this.emptyState.hidden = false;
            return;
        }

        this.emptyState.hidden = true;

        // Render each task
        tasks.forEach(task => {
            const taskElement = this.renderTask(task);
            this.taskList.appendChild(taskElement);
        });
    }

    /**
     * Render a single task element
     * @param {Object} task - Task object
     * @returns {HTMLElement} Task list item element
     */
    renderTask(task) {
        const li = document.createElement('li');
        li.className = 'task-item';
        if (task.completed) {
            li.classList.add('completed');
        }

        // Checkbox
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-checkbox';
        checkbox.checked = task.completed;
        checkbox.dataset.taskId = task.id;
        checkbox.setAttribute('aria-label', `Mark task "${task.text}" as ${task.completed ? 'incomplete' : 'complete'}`);

        // Task text
        const span = document.createElement('span');
        span.className = 'task-text';
        span.textContent = task.text;

        // Delete button
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn-delete';
        deleteBtn.textContent = 'Delete';
        deleteBtn.dataset.taskId = task.id;
        deleteBtn.setAttribute('aria-label', `Delete task "${task.text}"`);

        // Assemble task item
        li.appendChild(checkbox);
        li.appendChild(span);
        li.appendChild(deleteBtn);

        return li;
    }

    /**
     * Show error message
     * @param {string} message - Error message to display
     */
    showError(message) {
        this.errorMessage.textContent = message;
        this.input.focus();
    }

    /**
     * Clear error message
     */
    clearError() {
        this.errorMessage.textContent = '';
    }

    /**
     * Clear input field
     */
    clearInput() {
        this.input.value = '';
    }
}

// Application initialization
document.addEventListener('DOMContentLoaded', () => {
    // Initialize components
    const storageManager = new StorageManager('simple-todo-list-tasks');
    const taskManager = new TaskManager(storageManager);
    const uiManager = new UIManager(taskManager);

    // Display warning if localStorage is not available
    if (!storageManager.isAvailable) {
        const warning = document.createElement('div');
        warning.style.cssText = 'background-color: #fff3cd; color: #856404; padding: 1rem; margin: 1rem; border-radius: 8px; text-align: center;';
        warning.textContent = '⚠️ Local storage is not available. Your tasks will not be saved after closing this page.';
        document.querySelector('.container').insertBefore(warning, document.querySelector('main'));
    }
});
