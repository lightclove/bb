import { useEffect, useMemo, useRef, useState } from "react";
import {
  definePluginApp,
  experimental_Diff as Diff,
  experimental_useThread as useThread,
  experimental_useCanOpenFileExternally as useExternal,
  experimental_useRpcQuery as useQuery,
  experimental_useRpcKeyedQuery as useKeyed,
  experimental_useRpcMutation as useMutation,
  useBbNavigate,
} from "@get-bb/plugin-sdk/app";
import { git, target, hunks, patchKey, type FileChange } from "./git";
import "./review.css";

function Panel({ threadId }: { threadId: string }) {
  const { thread, status } = useThread(threadId);
  if (!thread?.environmentId)
    return (
      <p className="vd-note">
        {status === "loading" ? "Загрузка…" : "Выберите рабочую папку в треде"}
      </p>
    );
  return <Review key={thread.environmentId} environmentId={thread.environmentId} />;
}

const kinds = {
  added: "A",
  modified: "M",
  deleted: "D",
  renamed: "R",
  copied: "C",
  type_changed: "T",
};

export function Review({ environmentId }: { environmentId: string }) {
  const scope = { environmentId, target };
  const changes = useQuery({
    ...git,
    method: "files",
    input: { ...scope, ignoreWhitespace: false },
  });
  const result = changes.data;
  const data = result?.outcome === "available" ? result : null;
  const viewed = useQuery({ ...git, method: "viewed", input: scope, enabled: !!data });
  const mark = useMutation({ ...git, method: "markViewed" });
  const clear = useMutation({ ...git, method: "clearViewed" });
  const [query, filter] = useState("");
  const [pending, onlyPending] = useState(false);
  const [path, select] = useState("");
  const [showList, toggleList] = useState(true);
  const [layout, setLayout] = useState<"unified" | "split">("unified");
  const [wrap, setWrap] = useState(false);
  const [saving, save] = useState(false);
  const [error, report] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const selected = useRef<HTMLButtonElement>(null);
  const files = data?.files ?? [];
  const revisions = new Map(viewed.data?.files.map((f) => [f.path, f.revision]));
  const done = (f: FileChange) => revisions.get(f.path) === f.revision;
  const count = files.filter(done).length;
  const list = files.filter(
    (f) => (!pending || !done(f)) && f.path.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const index = Math.max(
    0,
    list.findIndex((f) => f.path === path),
  );
  const file = list[index];
  useEffect(() => {
    selected.current?.scrollIntoView({ block: "nearest" });
  }, [file?.path, showList]);

  async function markFile(f: FileChange) {
    if (saving) return;
    save(true);
    report("");
    try {
      if (done(f)) await clear.mutate({ ...scope, path: f.path });
      else await mark.mutate({ ...scope, path: f.path, revision: f.revision });
      await viewed.refetch();
    } catch {
      report("Не удалось сохранить отметку для " + f.path);
    } finally {
      save(false);
    }
  }
  function step(delta: number) {
    if (list.length) select(list[(index + delta + list.length) % list.length].path);
  }
  const message =
    result?.outcome === "unavailable"
      ? result.failure.message
      : result?.outcome === "not_applicable"
        ? result.message
        : changes.error?.message;

  return (
    <section
      className="vd"
      tabIndex={0}
      aria-label="Verdant"
      onKeyDown={(e) => {
        if (e.altKey || e.ctrlKey || e.metaKey || e.target === search.current) return;
        if (e.key === "/") {
          toggleList(true);
          requestAnimationFrame(() => search.current?.focus());
        } else if (e.key === "j" || e.key === "k") {
          // The focused hunk button unmounts when Reader changes files.
          e.currentTarget.focus({ preventScroll: true });
          step(e.key === "j" ? 1 : -1);
        } else return;
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <div className="vd-bar">
        <button aria-pressed={showList} onClick={() => toggleList(!showList)}>
          ☰ Файлы
        </button>
        <strong>Verdant</strong>
        <span title="Просмотрено">
          ✓ {count}/{files.length}
        </span>
        <span className="vd-fill" />
        <button title="Предыдущий файл (K)" disabled={list.length < 2} onClick={() => step(-1)}>
          ←
        </button>
        <span>
          {file ? index + 1 : 0} / {list.length}
        </span>
        <button title="Следующий файл (J)" disabled={list.length < 2} onClick={() => step(1)}>
          →
        </button>
        <button
          title="Обновить"
          disabled={changes.isFetching}
          onClick={() => {
            void changes.refetch();
            if (data) void viewed.refetch();
          }}
        >
          ↻
        </button>
      </div>
      <progress aria-label="Просмотрено" value={count} max={files.length || 1} />
      {message && <p role="alert">{message}</p>}
      {data?.truncated && <p role="alert">Git вернул неполный список</p>}
      {data?.repos
        .filter((r) => r.error)
        .map((r) => (
          <p role="alert" key={r.label}>
            {r.label} · {r.error}
          </p>
        ))}
      {viewed.error && <p role="alert">Отметки просмотра недоступны</p>}
      {error && <p role="alert">{error}</p>}
      <div className="vd-grid">
        {showList && (
          <aside>
            <div className="vd-bar">
              <input
                ref={search}
                type="search"
                placeholder="Найти файл  /"
                aria-label="Найти файл"
                value={query}
                onChange={(e) => filter(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") filter("");
                  if (e.key === "Enter") selected.current?.focus();
                }}
              />
              <button aria-pressed={pending} onClick={() => onlyPending(!pending)}>
                Осталось
              </button>
            </div>
            <div className="vd-list">
              {list.map((f) => {
                const slash = f.path.lastIndexOf("/");
                return (
                  <button
                    key={f.path}
                    className="vd-row"
                    aria-current={f === file}
                    ref={f === file ? selected : null}
                    title={f.path}
                    onClick={() => select(f.path)}
                  >
                    <b>{done(f) ? "✓" : kinds[f.changeKind]}</b>
                    <span>
                      {f.path.slice(slash + 1)}
                      <small>{f.path.slice(0, slash + 1)}</small>
                    </span>
                    <em>+{f.additions}</em>
                    <i>−{f.deletions}</i>
                  </button>
                );
              })}
            </div>
          </aside>
        )}
        {file ? (
          <article>
            <div className="vd-bar">
              <button aria-pressed={layout === "unified"} onClick={() => setLayout("unified")}>
                Вместе
              </button>
              <button aria-pressed={layout === "split"} onClick={() => setLayout("split")}>
                Рядом
              </button>
              <button aria-pressed={wrap} onClick={() => setWrap(!wrap)}>
                Перенос
              </button>
              <span className="vd-fill" />
              <button
                aria-pressed={done(file)}
                disabled={!viewed.data || !!viewed.error || saving || !!changes.error}
                onClick={() => void markFile(file)}
              >
                ✓ Просмотрено
              </button>
            </div>
            <Reader
              key={patchKey(environmentId, file)}
              environmentId={environmentId}
              file={file}
              initial={data?.initialPatches.find((p) => p.path === file.path)}
              layout={layout}
              wrap={wrap}
            />
          </article>
        ) : (
          <p className="vd-note">
            {!data
              ? changes.isLoading
                ? "Загрузка…"
                : ""
              : !files.length
                ? "Нет локальных изменений"
                : "Нет файлов по фильтру"}
          </p>
        )}
      </div>
    </section>
  );
}

function Reader({
  environmentId,
  file,
  initial,
  layout,
  wrap,
}: {
  environmentId: string;
  file: FileChange;
  initial?: { patch: string; truncated: boolean };
  layout: "unified" | "split";
  wrap: boolean;
}) {
  const navigate = useBbNavigate();
  const [requested, request] = useState(false);
  const [failed, fail] = useState(false);
  const [part, go] = useState<number | null>(null);
  const key = patchKey(environmentId, file);
  const enabled =
    !initial &&
    !file.binary &&
    file.loadMode !== "too_large" &&
    (requested || file.loadMode === "auto");
  const read = useKeyed({ ...git, method: "patches", keys: enabled ? [key] : [] });
  const row = read.data?.[key];
  const patch =
    initial ??
    (row?.outcome === "available" && row.patch.path === file.path ? row.patch : undefined);
  const parts = useMemo(() => hunks(patch?.patch ?? ""), [patch?.patch]);
  const current = parts[part ?? 0];
  const deleted = file.changeKind === "deleted";
  const line = (deleted ? current?.oldLine : current?.line) ?? 1;
  const options = {
    target: {
      kind: "workspace",
      environmentId,
      path: file.path,
      ...(deleted ? { experimental_ref: "HEAD" } : {}),
    },
    location: { kind: "line", line, column: null },
  } as const;
  const external = useExternal(options.target);
  const open = () => fail(!navigate.experimental_openFilePreview(options));
  const issue =
    row?.outcome === "unavailable"
      ? row.failure.message
      : row?.outcome === "not_applicable"
        ? row.message
        : read.error?.message;
  return (
    <>
      <div className="vd-path">
        {file.previousPath && file.previousPath + " → "}
        {file.path}
      </div>
      <div className="vd-bar">
        <button disabled={!parts.length} aria-pressed={part === null} onClick={() => go(null)}>
          Все
        </button>
        <button
          title="Предыдущая правка"
          disabled={!parts.length}
          onClick={() => go(((part ?? 0) + parts.length - 1) % parts.length)}
        >
          ↑
        </button>
        <span>{part === null ? "Блоки · " + parts.length : part + 1 + " / " + parts.length}</span>
        <button
          title="Следующая правка"
          disabled={!parts.length}
          onClick={() => go(((part ?? -1) + 1) % parts.length)}
        >
          ↓
        </button>
        <span className="vd-fill" />
        <button className="vd-open" onClick={open}>
          {deleted ? "HEAD" : "Открыть"} ↗ :{line}
        </button>
        {!deleted && external && (
          <button
            title="Открыть во внешнем редакторе"
            onClick={() => fail(!navigate.experimental_openFileExternally(options))}
          >
            В редактор
          </button>
        )}
      </div>
      {failed && <p role="alert">BB не смог открыть файл</p>}
      {patch?.truncated && <p role="alert">Показана только часть диффа</p>}
      <div className="vd-code" key={part ?? "all"}>
        {file.binary ? (
          "Двоичный файл"
        ) : file.loadMode === "too_large" ? (
          "Файл превышает лимит Git в BB"
        ) : patch ? (
          patch.patch ? (
            <Diff
              path={file.path}
              patch={part !== null && current ? current.body : patch.patch}
              view={layout}
              overflow={wrap ? "wrap" : "scroll"}
              showLineNumbers
            />
          ) : (
            "Нет текстовых изменений"
          )
        ) : !enabled ? (
          <button onClick={() => request(true)}>Загрузить дифф</button>
        ) : read.isLoading ? (
          "Загрузка…"
        ) : (
          <p role="alert">
            {issue ?? "Дифф недоступен"}{" "}
            <button onClick={() => void read.refetch()}>Повторить</button>
          </p>
        )}
      </div>
    </>
  );
}

export default definePluginApp((app) => {
  app.slots.experimental_tab({
    id: "review",
    context: { kind: "thread" },
    availability: "fixed",
    layout: "flush",
    title: "Verdant",
    icon: "GitCompare",
    component: Panel,
  });
});
