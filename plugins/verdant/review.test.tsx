import { test, expect } from "bun:test";
import { Window } from "happy-dom";
import { hunks, patchKey, git } from "./git";

const diff = "@@ -3,2 +7,2 @@ a\n same\n-old\n+new\n@@ -23 +27 @@ b\n-x\n+y\n";
const file = {
  path: "dir/notes.ts",
  revision: "r1",
  previousPath: null,
  changeKind: "modified",
  binary: false,
  additions: 2,
  deletions: 2,
  loadMode: "auto",
} as const;
test("hunks use first changed line and distinguish deleted and new sides", () => {
  const parts = hunks(diff);
  expect(parts.map((p) => [p.oldLine, p.line])).toEqual([
    [4, 8],
    [23, 27],
  ]);
  expect(parts[0].body).not.toContain("@@ -23");
  expect(hunks("@@ -0,0 +1 @@\n+@@ fake")[0].line).toBe(1);
  expect(hunks("Binary files differ")).toEqual([]);
});
test("Git cache is scoped to revision, path and environment", () => {
  expect(JSON.parse(patchKey("env", file))).toEqual([
    "env",
    { type: "uncommitted" },
    false,
    file.path,
    "r1",
  ]);
  expect(patchKey("env", file)).not.toBe(patchKey("env", { ...file, revision: "r2" }));
  expect(
    git.contract.clearViewed.input.safeParse({
      environmentId: "env",
      target: { type: "uncommitted" },
    }).success,
  ).toBe(false);
});

test("thread tab loads Git, selects a hunk, opens its line and switches files", async () => {
  const win = new Window();
  Object.assign(globalThis, {
    window: win,
    document: win.document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  const { mock } = await import("bun:test");
  const { act } = await import("react");
  const { createRoot } = await import("react-dom/client");
  const calls: unknown[] = [];
  const files = [file, { ...file, path: "deleted.ts", changeKind: "deleted" }];
  mock.module("@get-bb/plugin-sdk/app", () => ({
    definePluginApp: (fn: unknown) => fn,
    experimental_useThread: () => ({ thread: { environmentId: "env" } }),
    experimental_useRpcQuery: ({ method }: { method: string }) => ({
      data:
        method === "files"
          ? { outcome: "available", files, initialPatches: [], repos: [], truncated: false }
          : { files: [{ path: file.path, revision: "r0" }] },
    }),
    experimental_useRpcKeyedQuery: ({ keys }: { keys: string[] }) => ({
      data: Object.fromEntries(
        keys.map((k) => [
          k,
          {
            outcome: "available",
            patch: { path: JSON.parse(k)[3], patch: diff, truncated: false },
          },
        ]),
      ),
    }),
    experimental_useRpcMutation: () => ({ mutate: async (input: unknown) => calls.push(input) }),
    experimental_useCanOpenFileExternally: () => false,
    useBbNavigate: () => ({ experimental_openFilePreview: (input: unknown) => calls.push(input) }),
    experimental_Diff: ({ patch, view }: { patch: string; view: string }) => (
      <pre data-view={view}>{patch}</pre>
    ),
  }));
  const { Review } = await import("./app");
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root = createRoot(host);
  const click = async (selector: string) =>
    act(async () => {
      host.querySelector<HTMLButtonElement>(selector)!.click();
    });
  try {
    await act(async () => root.render(<Review environmentId="env" />));
    expect(host.textContent).toContain("Блоки · 2");
    expect(host.querySelector(".vd-row b")!.textContent).toBe("M");
    await click('[title="Предыдущая правка"]');
    expect(host.querySelector("pre")!.textContent).not.toContain("@@ -3");
    await click(".vd-open");
    expect(calls[0]).toMatchObject({ location: { line: 27 }, target: { path: file.path } });
    const press = async (key: string) =>
      act(async () => {
        win.document.activeElement!.dispatchEvent(new win.KeyboardEvent("keydown", { key, bubbles: true }));
      });
    host.querySelector<HTMLButtonElement>('[title="Предыдущая правка"]')!.focus();
    await press("j");
    expect(host.querySelector(".vd-path")!.textContent).toBe("deleted.ts");
    await press("k");
    expect(host.querySelector(".vd-path")!.textContent).toBe(file.path);
    await click('[title="deleted.ts"]');
    await click(".vd-open");
    expect(calls[1]).toMatchObject({ location: { line: 4 }, target: { experimental_ref: "HEAD" } });
  } finally {
    await act(async () => root.unmount());
    host.remove();
  }
});
