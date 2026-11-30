import test from "node:test";
import assert from "node:assert/strict";
import { addTask, toggleTask, loadTasks, saveTasks, STORAGE_KEY } from "../site/app.js";

test("adds a trimmed, incomplete task", () => {
  const tasks = addTask([], "  写项目文档  ");
  assert.equal(tasks.length, 1);
  assert.equal(tasks[0].title, "写项目文档");
  assert.equal(tasks[0].completed, false);
  assert.ok(tasks[0].id);
});

test("does not add an empty task", () => {
  assert.deepEqual(addTask([], "   "), []);
});

test("toggles only the selected task", () => {
  const tasks = [{ id: "a", title: "A", completed: false }, { id: "b", title: "B", completed: true }];
  assert.deepEqual(toggleTask(tasks, "a"), [{ ...tasks[0], completed: true }, tasks[1]]);
  assert.equal(tasks[0].completed, false);
});

test("round-trips tasks through storage and rejects corrupt data", () => {
  const map = new Map();
  const storage = { getItem: (key) => map.get(key), setItem: (key, value) => map.set(key, value) };
  const tasks = [{ id: "a", title: "A", completed: false }];
  saveTasks(storage, tasks);
  assert.deepEqual(loadTasks(storage), tasks);
  storage.setItem(STORAGE_KEY, "not json");
  assert.deepEqual(loadTasks(storage), []);
});
