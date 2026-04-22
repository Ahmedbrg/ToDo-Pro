const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const DOM = {
    taskForm: $('#taskForm'),
    taskInput: $('#taskInput'),
    taskPriority: $('#taskPriority'),
    taskDeadline: $('#taskDeadline'),
    taskCategory: $('#taskCategory'),
    taskList: $('#taskList'),
    emptyState: $('#emptyState'),
    themeToggle: $('#themeToggle'),
    searchInput: $('#searchInput'),
    sortSelect: $('#sortSelect'),
    statTotal: $('#statTotal'),
    statActive: $('#statActive'),
    statCompleted: $('#statCompleted'),
    statOverdue: $('#statOverdue'),
    progressBar: $('#progressBar'),
    progressText: $('#progressText'),
    editModal: $('#editModal'),
    editTaskText: $('#editTaskText'),
    editTaskPriority: $('#editTaskPriority'),
    editTaskDeadline: $('#editTaskDeadline'),
    editTaskCategory: $('#editTaskCategory'),
    btnSaveEdit: $('#btnSaveEdit'),
    btnCancelEdit: $('#btnCancelEdit'),
    modalClose: $('#modalClose'),
    btnClearCompleted: $('#btnClearCompleted'),
    btnCompleteAll: $('#btnCompleteAll'),
    toastContainer: $('#toastContainer'),
    statusFilters: $$('.status-filters .filter-btn'),
    priorityFilters: $$('.priority-filters .filter-btn'),
};

// ===== STATE =====
let tasks = [];               // tableau principal de tâches
let currentFilter = 'all';    // filtre de statut actif
let currentPriority = 'all';  // filtre de priorité actif
let editingTaskId = null;     // id de la tâche en cours d'édition
let draggedItem = null;       // élément en cours de drag

// ===== CONSTANTS =====
const STORAGE_KEY = 'todoapp_pro_tasks';
const THEME_KEY = 'todoapp_pro_theme';

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };
const CATEGORY_LABELS = {
    general: '📁 Général',
    travail: '💼 Travail',
    etudes: '📚 Études',
    personnel: '👤 Personnel',
};

// ===== UTILITY FUNCTIONS =====

/** Génère un identifiant unique */
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

/** Formate une date en format lisible (ex: "22 Avr 2026") */
function formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr + 'T00:00:00');
    const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

/** Vérifie si une date est dépassée */
function isOverdue(dateStr) {
    if (!dateStr) return false;
    const deadline = new Date(dateStr + 'T23:59:59');
    return deadline < new Date();
}

/** Vérifie si une date est aujourd'hui */
function isToday(dateStr) {
    if (!dateStr) return false;
    const today = new Date().toISOString().split('T')[0];
    return dateStr === today;
}

// ===== LOCALSTORAGE =====

/** Sauvegarde les tâches dans localStorage */
function saveTasks() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
        console.error('Erreur de sauvegarde:', e);
    }
}

/** Charge les tâches depuis localStorage */
function loadTasks() {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        if (data) {
            tasks = JSON.parse(data);
        }
    } catch (e) {
        console.error('Erreur de chargement:', e);
        tasks = [];
    }
}

/** Charge le thème sauvegardé */
function loadTheme() {
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme) {
        document.documentElement.setAttribute('data-theme', savedTheme);
    }
}

/** Sauvegarde le thème */
function saveTheme(theme) {
    localStorage.setItem(THEME_KEY, theme);
}

// ===== TOAST NOTIFICATIONS =====

/** Affiche une notification toast */
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = { success: '✅', error: '❌', info: 'ℹ️' };
    toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span> ${message}`;

    DOM.toastContainer.appendChild(toast);

    // Supprime le toast après 3 secondes
    setTimeout(() => {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ===== TASK CRUD OPERATIONS =====

/** Ajoute une nouvelle tâche */
function addTask(text, priority, deadline, category) {
    const task = {
        id: generateId(),
        text: text.trim(),
        priority: priority,
        deadline: deadline || null,
        category: category,
        completed: false,
        createdAt: new Date().toISOString(),
        order: tasks.length,
    };

    tasks.unshift(task); // ajoute au début
    saveTasks();
    renderTasks();
    updateStats();
    showToast('Tâche ajoutée avec succès !', 'success');
}

/** Supprime une tâche par son id */
function deleteTask(id) {
    // Animation de suppression
    const element = document.querySelector(`[data-task-id="${id}"]`);
    if (element) {
        element.classList.add('removing');
        setTimeout(() => {
            tasks = tasks.filter(t => t.id !== id);
            saveTasks();
            renderTasks();
            updateStats();
            showToast('Tâche supprimée', 'error');
        }, 350);
    }
}

/** Toggle le statut completed d'une tâche */
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        updateStats();

        if (task.completed) {
            showToast('Tâche terminée ! 🎉', 'success');
        }
    }
}

/** Ouvre le modal d'édition pour une tâche */
function openEditModal(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    editingTaskId = id;
    DOM.editTaskText.value = task.text;
    DOM.editTaskPriority.value = task.priority;
    DOM.editTaskDeadline.value = task.deadline || '';
    DOM.editTaskCategory.value = task.category;
    DOM.editModal.classList.add('active');
}

/** Ferme le modal d'édition */
function closeEditModal() {
    editingTaskId = null;
    DOM.editModal.classList.remove('active');
}

/** Sauvegarde les modifications d'une tâche */
function saveEdit() {
    if (!editingTaskId) return;

    const task = tasks.find(t => t.id === editingTaskId);
    if (task) {
        const newText = DOM.editTaskText.value.trim();
        if (!newText) {
            showToast('Le texte ne peut pas être vide !', 'error');
            return;
        }
        task.text = newText;
        task.priority = DOM.editTaskPriority.value;
        task.deadline = DOM.editTaskDeadline.value || null;
        task.category = DOM.editTaskCategory.value;

        saveTasks();
        renderTasks();
        updateStats();
        closeEditModal();
        showToast('Tâche modifiée ✏️', 'info');
    }
}

// ===== FILTERING & SORTING =====

/** Retourne les tâches filtrées et triées */
function getFilteredTasks() {
    let filtered = [...tasks];
    const searchQuery = DOM.searchInput.value.toLowerCase().trim();

    // Filtre par statut
    if (currentFilter === 'active') {
        filtered = filtered.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
        filtered = filtered.filter(t => t.completed);
    } else if (currentFilter === 'overdue') {
        filtered = filtered.filter(t => !t.completed && isOverdue(t.deadline));
    }

    // Filtre par priorité
    if (currentPriority !== 'all') {
        filtered = filtered.filter(t => t.priority === currentPriority);
    }

    // Filtre par recherche
    if (searchQuery) {
        filtered = filtered.filter(t =>
            t.text.toLowerCase().includes(searchQuery)
        );
    }

    // Tri
    const sortBy = DOM.sortSelect.value;
    filtered.sort((a, b) => {
        switch (sortBy) {
            case 'newest':
                return new Date(b.createdAt) - new Date(a.createdAt);
            case 'oldest':
                return new Date(a.createdAt) - new Date(b.createdAt);
            case 'priority':
                return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
            case 'deadline':
                if (!a.deadline) return 1;
                if (!b.deadline) return -1;
                return new Date(a.deadline) - new Date(b.deadline);
            case 'alpha':
                return a.text.localeCompare(b.text);
            default:
                return 0;
        }
    });

    return filtered;
}

// ===== DOM RENDERING =====

/** Crée le HTML d'un élément de tâche */
function createTaskElement(task) {
    const div = document.createElement('div');
    div.className = `task-item ${task.completed ? 'completed' : ''}`;
    div.setAttribute('data-task-id', task.id);
    div.setAttribute('draggable', 'true');

    // Deadline status
    let deadlineClass = '';
    let deadlineLabel = '';
    if (task.deadline) {
        if (task.completed) {
            deadlineClass = '';
            deadlineLabel = formatDate(task.deadline);
        } else if (isOverdue(task.deadline)) {
            deadlineClass = 'overdue';
            deadlineLabel = '⚠️ ' + formatDate(task.deadline);
        } else if (isToday(task.deadline)) {
            deadlineClass = 'today';
            deadlineLabel = "📌 Aujourd'hui";
        } else {
            deadlineLabel = formatDate(task.deadline);
        }
    }

    div.innerHTML = `
        <div class="priority-bar ${task.priority}"></div>
        <div class="task-checkbox ${task.completed ? 'checked' : ''}" data-action="toggle">
            ${task.completed ? '✓' : ''}
        </div>
        <div class="task-content">
            <div class="task-text">${escapeHTML(task.text)}</div>
            <div class="task-meta">
                <span class="task-badge badge-${task.priority}">
                    ${task.priority === 'high' ? '🔴 Haute' : task.priority === 'medium' ? '🟡 Moy.' : '🟢 Basse'}
                </span>
                <span class="badge-category">${CATEGORY_LABELS[task.category] || task.category}</span>
                ${task.deadline ? `<span class="task-deadline ${deadlineClass}">📅 ${deadlineLabel}</span>` : ''}
            </div>
        </div>
        <div class="task-actions">
            <button class="btn-action btn-edit" data-action="edit" title="Modifier">✏️</button>
            <button class="btn-action btn-delete" data-action="delete" title="Supprimer">🗑️</button>
        </div>
    `;

    return div;
}

/** Echappe le HTML pour éviter les injections XSS */
function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

/** Rendu complet de la liste de tâches dans le DOM */
function renderTasks() {
    const filtered = getFilteredTasks();

    // Vide la liste actuelle
    DOM.taskList.innerHTML = '';

    // Affiche chaque tâche
    filtered.forEach(task => {
        const element = createTaskElement(task);
        DOM.taskList.appendChild(element);
    });

    // Gère l'état vide
    if (filtered.length === 0) {
        DOM.emptyState.classList.add('visible');
    } else {
        DOM.emptyState.classList.remove('visible');
    }

    // Met à jour les compteurs de filtres
    updateFilterCounts();

    // Réattache les événements de drag & drop
    attachDragEvents();
}

/** Met à jour les statistiques */
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const active = total - completed;
    const overdue = tasks.filter(t => !t.completed && isOverdue(t.deadline)).length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

    // Animation des nombres avec compteur
    animateNumber(DOM.statTotal, total);
    animateNumber(DOM.statActive, active);
    animateNumber(DOM.statCompleted, completed);
    animateNumber(DOM.statOverdue, overdue);

    // Barre de progression
    DOM.progressBar.querySelector('.progress-fill').style.width = percent + '%';
    DOM.progressText.textContent = percent + '%';
}

/** Anime un nombre (effet compteur) */
function animateNumber(element, target) {
    const current = parseInt(element.textContent) || 0;
    if (current === target) return;

    const duration = 400;
    const start = performance.now();

    function update(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // Easing function
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = Math.round(current + (target - current) * eased);
        if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
}

/** Met à jour les compteurs sur les boutons de filtre */
function updateFilterCounts() {
    const all = tasks.length;
    const active = tasks.filter(t => !t.completed).length;
    const completed = tasks.filter(t => t.completed).length;
    const overdue = tasks.filter(t => !t.completed && isOverdue(t.deadline)).length;

    $('#countAll').textContent = all;
    $('#countActive').textContent = active;
    $('#countCompleted').textContent = completed;
    $('#countOverdue').textContent = overdue;
}

// ===== DRAG & DROP =====

/** Attache les événements de drag & drop à chaque tâche */
function attachDragEvents() {
    const items = DOM.taskList.querySelectorAll('.task-item');

    items.forEach(item => {
        item.addEventListener('dragstart', handleDragStart);
        item.addEventListener('dragend', handleDragEnd);
        item.addEventListener('dragover', handleDragOver);
        item.addEventListener('dragenter', handleDragEnter);
        item.addEventListener('dragleave', handleDragLeave);
        item.addEventListener('drop', handleDrop);
    });
}

function handleDragStart(e) {
    draggedItem = this;
    this.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', this.dataset.taskId);
}

function handleDragEnd() {
    this.classList.remove('dragging');
    // Enlève toutes les classes drag-over
    DOM.taskList.querySelectorAll('.task-item').forEach(item => {
        item.classList.remove('drag-over');
    });
    draggedItem = null;
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
}

function handleDragEnter(e) {
    e.preventDefault();
    if (this !== draggedItem) {
        this.classList.add('drag-over');
    }
}

function handleDragLeave() {
    this.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    this.classList.remove('drag-over');

    if (this === draggedItem) return;

    const draggedId = e.dataTransfer.getData('text/plain');
    const targetId = this.dataset.taskId;

    // Réorganise le tableau tasks
    const dragIdx = tasks.findIndex(t => t.id === draggedId);
    const targetIdx = tasks.findIndex(t => t.id === targetId);

    if (dragIdx === -1 || targetIdx === -1) return;

    // Retire l'élément et le réinsère à la bonne position
    const [movedTask] = tasks.splice(dragIdx, 1);
    tasks.splice(targetIdx, 0, movedTask);

    saveTasks();
    renderTasks();
    showToast('Tâche réorganisée 🔄', 'info');
}

// ===== EVENT LISTENERS =====

/** Initialise tous les event listeners */
function initEventListeners() {
    // Soumission du formulaire
    DOM.taskForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const text = DOM.taskInput.value.trim();
        if (!text) return;

        addTask(
            text,
            DOM.taskPriority.value,
            DOM.taskDeadline.value,
            DOM.taskCategory.value
        );

        // Reset du formulaire
        DOM.taskInput.value = '';
        DOM.taskDeadline.value = '';
        DOM.taskPriority.value = 'medium';
        DOM.taskCategory.value = 'general';
        DOM.taskInput.focus();
    });

    // Délégation d'événements sur la liste (click sur checkbox, edit, delete)
    DOM.taskList.addEventListener('click', function (e) {
        const target = e.target.closest('[data-action]');
        if (!target) return;

        const taskItem = target.closest('.task-item');
        const taskId = taskItem.dataset.taskId;
        const action = target.dataset.action;

        if (action === 'toggle') toggleTask(taskId);
        else if (action === 'edit') openEditModal(taskId);
        else if (action === 'delete') deleteTask(taskId);
    });

    // Filtres de statut
    DOM.statusFilters.forEach(btn => {
        btn.addEventListener('click', function () {
            DOM.statusFilters.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentFilter = this.dataset.filter;
            renderTasks();
        });
    });

    // Filtres de priorité
    DOM.priorityFilters.forEach(btn => {
        btn.addEventListener('click', function () {
            DOM.priorityFilters.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentPriority = this.dataset.priority;
            renderTasks();
        });
    });

    // Recherche en temps réel (avec debounce)
    let searchTimer;
    DOM.searchInput.addEventListener('input', function () {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => renderTasks(), 250);
    });

    // Tri
    DOM.sortSelect.addEventListener('change', () => renderTasks());

    // Dark mode toggle
    DOM.themeToggle.addEventListener('click', function () {
        const html = document.documentElement;
        const current = html.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-theme', next);
        saveTheme(next);
    });

    // Modal d'édition
    DOM.btnSaveEdit.addEventListener('click', saveEdit);
    DOM.btnCancelEdit.addEventListener('click', closeEditModal);
    DOM.modalClose.addEventListener('click', closeEditModal);
    DOM.editModal.addEventListener('click', function (e) {
        if (e.target === this) closeEditModal();
    });

    // Raccourci clavier Escape pour fermer le modal
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && DOM.editModal.classList.contains('active')) {
            closeEditModal();
        }
    });

    // Actions en masse
    DOM.btnClearCompleted.addEventListener('click', function () {
        const count = tasks.filter(t => t.completed).length;
        if (count === 0) {
            showToast('Aucune tâche terminée à supprimer', 'info');
            return;
        }
        tasks = tasks.filter(t => !t.completed);
        saveTasks();
        renderTasks();
        updateStats();
        showToast(`${count} tâche(s) supprimée(s)`, 'success');
    });

    DOM.btnCompleteAll.addEventListener('click', function () {
        const activeTasks = tasks.filter(t => !t.completed);
        if (activeTasks.length === 0) {
            showToast('Toutes les tâches sont déjà terminées !', 'info');
            return;
        }
        tasks.forEach(t => t.completed = true);
        saveTasks();
        renderTasks();
        updateStats();
        showToast('Toutes les tâches terminées ! 🎉', 'success');
    });
}

// ===== INITIALISATION =====

/** Point d'entrée principal - lance l'application */
function init() {
    loadTheme();        // charge le thème sauvegardé
    loadTasks();        // charge les tâches depuis localStorage
    initEventListeners(); // attache tous les listeners
    renderTasks();      // premier rendu de la liste
    updateStats();      // met à jour les statistiques

    // Met la date minimum à aujourd'hui pour le datepicker
    const today = new Date().toISOString().split('T')[0];
    DOM.taskDeadline.setAttribute('min', today);
}

// Lance l'app quand le DOM est prêt
document.addEventListener('DOMContentLoaded', init);
