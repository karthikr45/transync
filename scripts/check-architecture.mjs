import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const roots = ["app", "features", "components", "lib"];
function files(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) =>
      entry.isDirectory() ? files(path.join(dir, entry.name)) : [path.join(dir, entry.name)],
    );
}
const normalize = (name) => name.replaceAll("\\", "/");
const service = (file) => /(?:^|\/)api(?:\/|\.ts$)/.test(file) || file.startsWith("lib/http/");
const domain = (file) =>
  /(?:^|\/)(?:domain\/|[^/]*contracts\.ts$|schemas\.ts$|model\.ts$)/.test(file);
const controller = (file) => /(?:^|\/)(?:hooks\/|hooks\.ts$|use-[^/]+\.ts$)/.test(file);
/** Resolve aliases, relative imports, re-exports and dynamic imports before checking boundaries. */
export function inspectArchitecture(input) {
  const sources = new Map(
    Object.entries(input).map(([name, text]) => [
      normalize(name),
      ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true),
    ]),
  );
  const errors = [];
  const graph = new Map();
  function resolve(from, name) {
    const base = name.startsWith("@/")
      ? name.slice(2)
      : name.startsWith(".")
        ? normalize(path.posix.normalize(path.posix.join(path.posix.dirname(from), name)))
        : name;
    return (
      [base, base + ".ts", base + ".tsx", base + "/index.ts", base + "/index.tsx"].find(
        (candidate) => sources.has(candidate),
      ) ?? base
    );
  }
  for (const [file, source] of sources) {
    const deps = [];
    const fail = (message) => errors.push(`${file}: ${message}`);
    function visit(node) {
      if (
        (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
        node.moduleSpecifier &&
        ts.isStringLiteral(node.moduleSpecifier)
      ) {
        const typeOnly =
          node.isTypeOnly || (ts.isImportDeclaration(node) && node.importClause?.isTypeOnly);
        deps.push({ target: resolve(file, node.moduleSpecifier.text), typeOnly });
      }
      if (ts.isCallExpression(node)) {
        const expr = node.expression.getText(source);
        if (
          (expr === "import" || expr === "require") &&
          node.arguments[0] &&
          ts.isStringLiteral(node.arguments[0])
        )
          deps.push({ target: resolve(file, node.arguments[0].text), typeOnly: false });
        if (/^(?:window\.|globalThis\.)?fetch$/.test(expr) && file !== "lib/http/create-client.ts")
          fail("Network access belongs in the HTTP transport.");
        if (expr === "apiFetch" && node.typeArguments?.length)
          fail("Transport returns unknown; validate the response with a schema.");
      }
      if (
        ts.isIdentifier(node) &&
        ["localStorage", "sessionStorage"].includes(node.text) &&
        file !== "lib/session/browser-session.ts"
      )
        fail("Storage access belongs in the session adapter.");
      if (
        domain(file) &&
        !(node.parent && ts.isPropertyAssignment(node.parent) && node.parent.name === node) &&
        !(node.parent && ts.isPropertySignature(node.parent) && node.parent.name === node) &&
        ts.isIdentifier(node) &&
        ["window", "document", "localStorage", "sessionStorage"].includes(node.text)
      )
        fail("Domain code must not depend on the browser.");
      ts.forEachChild(node, visit);
    }
    visit(source);
    graph.set(file, deps);
  }
  for (const [file, deps] of graph) {
    for (const { target } of deps) {
      if (
        ["lib/api", "lib/types.api", "lib/device-workflow"].some(
          (old) => target === old || target === old + ".ts",
        )
      )
        errors.push(`${file}: Import the owning feature instead of a global facade.`);
      if (
        domain(file) &&
        (service(target) ||
          controller(target) ||
          target.endsWith(".tsx") ||
          target === "react" ||
          target.startsWith("next/"))
      )
        errors.push(`${file}: Domain depends on outer layer ${target}.`);
      if (service(file) && (controller(target) || target.endsWith(".tsx")))
        errors.push(`${file}: Service depends on presentation/controller ${target}.`);
      if (
        target === "lib/session/browser-session.ts" &&
        !["lib/auth.ts", "lib/http/client.ts"].includes(file)
      )
        errors.push(`${file}: Use the public session interface, not its storage adapter.`);
    }
    if (file.endsWith(".tsx")) {
      const seen = new Set();
      function check(target) {
        if (seen.has(target) || controller(target)) return;
        seen.add(target);
        if (service(target)) {
          errors.push(`${file}: Presentation reaches service ${target}; use a controller.`);
          return;
        }
        for (const dep of graph.get(target) ?? []) if (!dep.typeOnly) check(dep.target);
      }
      for (const dep of deps) if (!dep.typeOnly) check(dep.target);
    }
  }
  // Runtime cycles make initialization order and feature ownership unpredictable.
  const active = new Set(),
    done = new Set();
  function cycle(file, chain) {
    if (active.has(file)) {
      errors.push(`Runtime dependency cycle: ${[...chain, file].join(" -> ")}`);
      return;
    }
    if (done.has(file)) return;
    active.add(file);
    for (const dep of graph.get(file) ?? [])
      if (!dep.typeOnly && sources.has(dep.target)) cycle(dep.target, [...chain, file]);
    active.delete(file);
    done.add(file);
  }
  for (const file of sources.keys()) cycle(file, []);
  return [...new Set(errors)];
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const input = Object.fromEntries(
    roots
      .flatMap(files)
      .filter((file) => /\.tsx?$/.test(file))
      .map((file) => [normalize(file), fs.readFileSync(file, "utf8")]),
  );
  const errors = inspectArchitecture(input);
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exitCode = 1;
  } else
    console.log(
      "Architecture passed: resolved dependency boundaries, pure domains, session storage ownership and runtime cycles.",
    );
}
