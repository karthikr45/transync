import { test } from "node:test";
import assert from "node:assert/strict";
import { inspectArchitecture } from "./check-architecture.mjs";

test("catches a relative service import through a barrel from an arbitrarily named view", () => {
  const result = inspectArchitecture({
    "features/example/arbitrary.tsx": 'import { save } from "./exports";',
    "features/example/exports.ts": 'export { save } from "./api";',
    "features/example/api.ts": "export const save = () => 1;",
  });
  assert.ok(result.some((message) => message.includes("Presentation reaches service")));
});
test("permits a controller between presentation and service", () => {
  assert.deepEqual(
    inspectArchitecture({
      "features/example/view.tsx": 'import { useExample } from "./hooks";',
      "features/example/hooks.ts":
        'import { save } from "./api"; export const useExample=()=>save();',
      "features/example/api.ts": "export const save=()=>1;",
    }),
    [],
  );
});
test("catches dynamic API imports and direct storage/network calls", () => {
  const result = inspectArchitecture({
    "features/example/view.tsx": 'import("./api"); window.fetch("/x"); localStorage.getItem("x");',
    "features/example/api.ts": "export {};",
  });
  assert.equal(result.length, 3);
});
test("forbids React and browser behavior inside domain modules", () => {
  assert.ok(
    inspectArchitecture({
      "features/example/domain/rule.ts": 'import { useState } from "react"; window.alert("x");',
    }).length >= 2,
  );
});
test("detects runtime cycles while allowing type-only references", () => {
  assert.ok(
    inspectArchitecture({ "lib/a.ts": 'import "./b";', "lib/b.ts": 'import "./a";' }).some((e) =>
      e.includes("cycle"),
    ),
  );
  assert.deepEqual(
    inspectArchitecture({
      "lib/a.ts": 'import type { B } from "./b";',
      "lib/b.ts": 'import type { A } from "./a";',
    }),
    [],
  );
});
