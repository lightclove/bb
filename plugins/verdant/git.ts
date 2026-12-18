import { z } from "zod";

const scope = z.object({
  environmentId: z.string().min(1),
  target: z.object({ type: z.literal("uncommitted") }),
});
const path = z.string().min(1);
const revision = z.string().min(1);
const identity = z.object({ path, revision });
const file = identity.extend({
  previousPath: z.string().nullable(),
  changeKind: z.enum(["added", "modified", "deleted", "renamed", "copied", "type_changed"]),
  additions: z.number().int().nonnegative(),
  deletions: z.number().int().nonnegative(),
  binary: z.boolean(),
  loadMode: z.enum(["auto", "on_demand", "too_large"]),
});
export type FileChange = z.infer<typeof file>;
const patch = z.object({ path, patch: z.string(), truncated: z.boolean() });
const unavailable = z.object({
  outcome: z.literal("unavailable"),
  failure: z.object({ message: z.string() }),
});
const noGit = z.object({ outcome: z.literal("not_applicable"), message: z.string() });
const outcome = z.literal("available");
const ok = z.object({ ok: z.literal(true) });

export const git = {
  pluginId: "bb--git",
  contract: {
    files: {
      input: scope.extend({ ignoreWhitespace: z.boolean() }),
      output: z.union([
        noGit,
        unavailable,
        z.object({
          outcome,
          files: z.array(file),
          initialPatches: z.array(patch),
          truncated: z.boolean(),
          repos: z.array(z.object({ label: z.string(), error: z.string().nullable() })),
        }),
      ]),
    },
    patches: {
      input: z.object({ keys: z.array(z.string()) }),
      output: z.record(z.string(), z.union([noGit, unavailable, z.object({ outcome, patch })])),
    },
    viewed: { input: scope, output: z.object({ files: z.array(identity) }) },
    markViewed: { input: scope.extend({ path, revision }), output: ok },
    clearViewed: { input: scope.extend({ path }), output: ok },
  },
};

export const target = { type: "uncommitted" } as const;

// bb--git 0.52 parseGitPatchKey tuple, including whitespace and revision.
export function patchKey(environmentId: string, file: FileChange) {
  return JSON.stringify([environmentId, target, false, file.path, file.revision]);
}

export function hunks(patch: string) {
  const headers = [...patch.matchAll(/^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@.*$/gm)];
  return headers.map((header, index) => {
    const body = patch.slice(header.index, headers[index + 1]?.index);
    let context = 0;
    for (const line of body.split("\n").slice(1)) {
      if (!line.startsWith(" ")) break;
      context++;
    }
    return {
      oldLine: Math.max(1, Number(header[1]) + context),
      line: Math.max(1, Number(header[2]) + context),
      body,
    };
  });
}
