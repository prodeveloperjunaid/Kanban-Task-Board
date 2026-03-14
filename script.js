const modal = document.getElementById('taskModal');
const addTaskBtn = document.getElementById('addTaskBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const saveTaskBtn = document.getElementById('saveTaskBtn');
const taskTitle = document.getElementById('taskTitle');
const taskDescription = document.getElementById('taskDescription');
const todoList = document.getElementById('todoList');
const inprogressList = document.getElementById('inprogressList');
const doneList = document.getElementById('doneList');

let tasks = JSON.parse(localStorage.getItem('kanbanTasks')) || [];
let draggedTask = null;

function saveTasks() {
    localStorage.setItem('kanbanTasks', JSON.stringify(tasks));
}

function updateTaskCounts() {
    document.getElementById('todoCount').textContent = tasks.filter(t => t.status === 'todo').length;
    document.getElementById('inprogressCount').textContent = tasks.filter(t => t.status === 'inprogress').length;
    document.getElementById('doneCount').textContent = tasks.filter(t => t.status === 'done').length;
}

function renderTasks() {
    todoList.innerHTML = '';
    inprogressList.innerHTML = '';
    doneList.innerHTML = '';
    
    tasks.forEach((task, index) => {
        const taskCard = document.createElement('div');
        taskCard.className = 'task-card';
        taskCard.draggable = true;
        taskCard.dataset.index = index;
        
        taskCard.innerHTML = `
            <h3>${task.title}</h3>
            <p>${task.description || ''}</p>
            <div class="task-actions">
                <button class="edit-btn" onclick="editTask(${index})"><i class="fas fa-edit"></i></button>
                <button class="delete-btn" onclick="deleteTask(${index})"><i class="fas fa-trash"></i></button>
            </div>
        `;
        
        taskCard.addEventListener('dragstart', dragStart);
        taskCard.addEventListener('dragend', dragEnd);
        
        if (task.status === 'todo') {
            todoList.appendChild(taskCard);
        } else if (task.status === 'inprogress') {
            inprogressList.appendChild(taskCard);
        } else if (task.status === 'done') {
            doneList.appendChild(taskCard);
        }
    });
    
    updateTaskCounts();
}

function addTask() {
    const title = taskTitle.value.trim();
    const description = taskDescription.value.trim();
    
    if (title === '') {
        alert('Please enter a task title!');
        return;
    }
    
    tasks.push({
        title: title,
        description: description,
        status: 'todo'
    });
    
    saveTasks();
    renderTasks();
    closeModal();
}

function deleteTask(index) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks.splice(index, 1);
        saveTasks();
        renderTasks();
    }
}

function editTask(index) {
    const task = tasks[index];
    const newTitle = prompt('Edit task title:', task.title);
    
    if (newTitle !== null && newTitle.trim() !== '') {
        task.title = newTitle.trim();
        const newDescription = prompt('Edit task description:', task.description);
        if (newDescription !== null) {
            task.description = newDescription.trim();
        }
        saveTasks();
        renderTasks();
    }
}

function openModal() {
    modal.classList.add('show');
    taskTitle.value = '';
    taskDescription.value = '';
    taskTitle.focus();
}

function closeModal() {
    modal.classList.remove('show');
}

function dragStart(e) {
    draggedTask = e.target;
    e.target.style.opacity = '0.5';
}

function dragEnd(e) {
    e.target.style.opacity = '1';
    draggedTask = null;
}

function allowDrop(e) {
    e.preventDefault();
}

function drop(e) {
    e.preventDefault();
    
    if (!draggedTask) return;
    
    const taskList = e.target.closest('.task-list');
    if (!taskList) return;
    
    const status = taskList.id === 'todoList' ? 'todo' : 
                   taskList.id === 'inprogressList' ? 'inprogress' : 'done';
    
    const index = parseInt(draggedTask.dataset.index);
    tasks[index].status = status;
    
    saveTasks();
    renderTasks();
}

addTaskBtn.addEventListener('click', openModal);
closeModalBtn.addEventListener('click', closeModal);
saveTaskBtn.addEventListener('click', addTask);

modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        closeModal();
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeModal();
    }
});

renderTasks();
