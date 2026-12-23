export const STORAGE_KEY = "issue-agent-demo-tasks";
export const FILTER_STORAGE_KEY = "issue-agent-demo-filter";
export const FILTERS = ["all", "active", "completed"];

export function addTask(tasks, title) {
  const trimmed = title.trim();
  if (!trimmed) return tasks;
  return [...tasks, { id: crypto.randomUUID(), title: trimmed, completed: false }];
}

export function toggleTask(tasks, id) {
  return tasks.map((task) => task.id === id ? { ...task, completed: !task.completed } : task);
}

export function filterTasks(tasks, filter) {
  if (filter === "active") return tasks.filter((task) => !task.completed);
  if (filter === "completed") return tasks.filter((task) => task.completed);
  return [...tasks];
}

export function loadFilter(storage) {
  const value = storage.getItem(FILTER_STORAGE_KEY);
  return FILTERS.includes(value) ? value : "all";
}

export function saveFilter(storage, filter) {
  if (FILTERS.includes(filter)) storage.setItem(FILTER_STORAGE_KEY, filter);
}

export function loadTasks(storage) {
  try {
    const parsed = JSON.parse(storage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter((task) =>
      task && typeof task.id === "string" && typeof task.title === "string" && typeof task.completed === "boolean"
    ) : [];
  } catch {
    return [];
  }
}

export function saveTasks(storage, tasks) {
  storage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}
if (typeof document !== "undefined") {
  const form = document.querySelector("#task-form");
  const input = document.querySelector("#task-input");
  const list = document.querySelector("#task-list");
  const count = document.querySelector("#task-count");
  const empty = document.querySelector("#empty-state");
  const filterButtons = [...document.querySelectorAll("[data-filter]")];
  let tasks = loadTasks(localStorage);
  let filter = loadFilter(localStorage);

  function render() {
    const visibleTasks = filterTasks(tasks, filter);
    list.replaceChildren();
    for (const task of visibleTasks) {
      const item = document.createElement("li");
      const label = document.createElement("label");
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = task.completed;
      checkbox.addEventListener("change", () => {
        tasks = toggleTask(tasks, task.id);
        saveTasks(localStorage, tasks);
        render();
      });
      const title = document.createElement("span");
      title.textContent = task.title;
      if (task.completed) title.className = "done";
      label.append(checkbox, title);
      item.append(label);
      list.append(item);
    }
    for (const button of filterButtons) {
      button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
    }
    count.textContent = `${visibleTasks.length} 项`;
    empty.hidden = visibleTasks.length > 0;
    if (tasks.length === 0) {
      empty.textContent = "还没有任务，先添加一项。";
    } else if (visibleTasks.length === 0) {
      empty.textContent = filter === "active" ? "没有进行中的任务。" : "没有已完成的任务。";
    }
  }

  for (const button of filterButtons) {
    button.addEventListener("click", () => {
      filter = button.dataset.filter;
      saveFilter(localStorage, filter);
      render();
    });
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    tasks = addTask(tasks, input.value);
    saveTasks(localStorage, tasks);
    input.value = "";
    render();
  });
  render();
}
