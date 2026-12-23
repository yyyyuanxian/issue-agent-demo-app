import test from "node:test";
import assert from "node:assert/strict";
import { filterTasks, loadFilter, saveFilter, FILTER_STORAGE_KEY } from "../site/app.js";

const tasks = [
  { id: "a", title: "进行中任务", completed: false },
  { id: "b", title: "已完成任务", completed: true },
  { id: "c", title: "另一项进行中", completed: false },
];

function memoryStorage() {
  const map = new Map();
  return { getItem: (key) => map.get(key) ?? null, setItem: (key, value) => map.set(key, value) };
}

test("all filter returns every task without mutating the input", () => {
  const result = filterTasks(tasks, "all");
  assert.deepEqual(result, tasks);
  assert.notEqual(result, tasks);
  assert.equal(tasks.length, 3);
});

test("active filter returns only incomplete tasks", () => {
  assert.deepEqual(filterTasks(tasks, "active").map((task) => task.id), ["a", "c"]);
});

test("completed filter returns only completed tasks", () => {
  assert.deepEqual(filterTasks(tasks, "completed").map((task) => task.id), ["b"]);
});

test("unknown filters fall back to showing all tasks", () => {
  assert.deepEqual(filterTasks(tasks, "something-else"), tasks);
});

test("filters produce an empty list when nothing matches", () => {
  assert.deepEqual(filterTasks([], "active"), []);
  assert.deepEqual(filterTasks(tasks.map((task) => ({ ...task, completed: false })), "completed"), []);
});

test("selected filter is persisted and restored", () => {
  const storage = memoryStorage();
  assert.equal(loadFilter(storage), "all");
  saveFilter(storage, "completed");
  assert.equal(storage.getItem(FILTER_STORAGE_KEY), "completed");
  assert.equal(loadFilter(storage), "completed");
});

test("invalid stored filter falls back to all", () => {
  const storage = memoryStorage();
  storage.setItem(FILTER_STORAGE_KEY, "bogus");
  assert.equal(loadFilter(storage), "all");
});
