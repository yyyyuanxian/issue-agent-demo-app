export const STORAGE_KEY = "issue-agent-demo-tasks";

export function addTask(tasks, title) {
  const trimmed = title.trim();
  if (!trimmed) return tasks;
  return [...tasks, { id: crypto.randomUUID(), title: trimmed, completed: false }];
}

export function toggleTask(tasks, id) {
  return tasks.map((task) => task.id === id ? { ...task, completed: !task.completed } : task);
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
  let tasks = loadTasks(localStorage);

  function render() {
    list.replaceChildren();
    for (const task of tasks) {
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
    count.textContent = `${tasks.length} 项`;
    empty.hidden = tasks.length > 0;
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
