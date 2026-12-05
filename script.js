const STORAGE_KEY = "studyflow_tasks_v1";
const form = document.getElementById("taskForm");
const titleInput = document.getElementById("taskTitle");
const dateInput = document.getElementById("taskDate");
const priorityInput = document.getElementById("taskPriority");
const categoryInput = document.getElementById("taskCategory");
const taskList = document.getElementById("taskList");
const filterStatus = document.getElementById("filterStatus");

let tasks = loadTasks();

function loadTasks() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { return []; }
}
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[ch]));
}
function render() {
  const completed = tasks.filter(task => task.completed).length;
  document.getElementById("totalCount").textContent = tasks.length;
  document.getElementById("completedCount").textContent = completed;
  document.getElementById("pendingCount").textContent = tasks.length - completed;
  const percent = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
  document.getElementById("progressText").textContent = percent + "%";
  document.getElementById("progressBar").style.width = percent + "%";

  const filter = filterStatus.value;
  const visible = tasks.filter(task => filter === "all" ||
    (filter === "completed" ? task.completed : !task.completed));

  if (!visible.length) {
    taskList.innerHTML = '<div class="empty"><span>✦</span><strong>No tasks to show</strong><p>Add a task or change the filter.</p></div>';
    return;
  }
  taskList.innerHTML = visible.map(task => `
    <article class="task ${task.completed ? "done" : ""}">
      <input type="checkbox" aria-label="Mark ${escapeHTML(task.title)} complete"
        data-action="toggle" data-id="${task.id}" ${task.completed ? "checked" : ""}>
      <div>
        <div class="task-title">${escapeHTML(task.title)}</div>
        <div class="task-meta">${escapeHTML(task.category)} · Due ${escapeHTML(task.dueDate)}</div>
      </div>
      <div>
        <span class="pill ${escapeHTML(task.priority)}">${escapeHTML(task.priority)}</span>
        <button class="delete" aria-label="Delete task" data-action="delete" data-id="${task.id}">✕</button>
      </div>
    </article>`).join("");
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title || !dateInput.value) return;
  tasks.unshift({
    id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random())),
    title, dueDate: dateInput.value, priority: priorityInput.value,
    category: categoryInput.value, completed: false
  });
  saveTasks();
  form.reset();
  dateInput.value = new Date().toISOString().slice(0, 10);
  render();
  titleInput.focus();
});

taskList.addEventListener("change", event => {
  if (event.target.dataset.action !== "toggle") return;
  const task = tasks.find(item => item.id === event.target.dataset.id);
  if (task) { task.completed = event.target.checked; saveTasks(); render(); }
});
taskList.addEventListener("click", event => {
  const button = event.target.closest('[data-action="delete"]');
  if (!button) return;
  tasks = tasks.filter(item => item.id !== button.dataset.id);
  saveTasks();
  render();
});
filterStatus.addEventListener("change", render);

const now = new Date();
document.getElementById("todayDate").textContent =
  now.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
dateInput.min = now.toISOString().slice(0, 10);
dateInput.value = dateInput.min;
render();
