import test from "node:test";
import assert from "node:assert/strict";
import { addTask } from "../site/app.js";

test("agent acceptance test folder is active", () => {
  assert.equal(addTask([], "demo").length, 1);
});
