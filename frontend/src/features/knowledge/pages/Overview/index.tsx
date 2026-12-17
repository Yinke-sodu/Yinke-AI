import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowDownNarrowWide,
  ArrowUpNarrowWide,
  LayoutGrid,
  List,
  Plus,
  RefreshCw,
  Search,
  SquarePen,
  Trash2,
  FileUp,
  FolderUp,
} from "lucide-react";
import CreateKnowledgeModal from "../../components/CreateKnowledgeModal";
import DeleteConfirmModal from "../../components/DeleteConfirmModal";
import AskBox, { type AskChip } from "../../components/AskBox";
import SearchModal, {
  type SearchResult,
} from "../../components/SearchModal";
import FilePreviewDrawer, {
  type PreviewFile,
} from "../../components/FilePreview";
import {
  formatDate,
  formatSize,
  loadKbs,
  saveKbs,
  type KbFile,
  type KnowledgeBase,
} from "../../lib/kbStore";
import { extractPreview, extractText } from "../../lib/parseFile";
import { getFileIcon } from "../../lib/fileIcon";
import kbIcon from "../../assets/kb-icon.png";
import kbFileIcon from "../../assets/kb-file-icon.png";
import folderIcon from "../../assets/folder-icon.png";

const RECENT_FILES_KEY = "ai-kb:recent-files";

function loadRecentFiles(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_FILES_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list)
      ? list.filter((key) => typeof key === "string")
      : [];
  } catch {
    return [];
  }
}

export default function OverviewPage() {
  const navigate = useNavigate();
  const [createOpen, setCreateOpen] = useState(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [recentKeys, setRecentKeys] = useState<string[]>(loadRecentFiles);
  const [items, setItems] = useState<KnowledgeBase[]>([]);
  const [openKb, setOpenKb] = useState<string | null>(null);
  const [folderPath, setFolderPath] = useState<number[]>([]);
  const [selectedRows, setSelectedRows] = useState<Set<number>>(new Set());
  const [previewTarget, setPreviewTarget] = useState<{
    path: number[];
    index: number;
  } | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    title: string;
    description: string;
    onConfirm: () => void;
  } | null>(null);

  useEffect(() => {
    loadKbs()
      .then((list) => setItems(list))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded) void saveKbs(items);
  }, [items, loaded]);

  // 记录最近打开的文件（按文件名路径去重，最多 20 条）
  const markRecent = (key: string) => {
    setRecentKeys((prev) => {
      const next = [key, ...prev.filter((item) => item !== key)].slice(0, 20);
      try {
        localStorage.setItem(RECENT_FILES_KEY, JSON.stringify(next));
      } catch {
        // 忽略本地存储异常
      }
      return next;
    });
  };

  const currentKb = items.find((kb) => kb.id === openKb) ?? null;

  // 当前文件夹链路与可见列表
  const folderChain: KbFile[] = [];
  let visibleFiles: KbFile[] = currentKb?.files ?? [];
  for (const index of folderPath) {
    const node = visibleFiles[index];
    if (!node?.children) break;
    folderChain.push(node);
    visibleFiles = node.children;
  }

  // 从当前列表实时取值，解析完成后预览内容会自动刷新
  let previewSource: KbFile | null = null;
  if (currentKb && previewTarget) {
    let list: KbFile[] | undefined = currentKb.files;
    for (const i of previewTarget.path) {
      list = list?.[i]?.children;
    }
    previewSource = list?.[previewTarget.index] ?? null;
  }
  const previewFile: PreviewFile | null = previewSource
    ? {
        name: previewSource.name,
        text: previewSource.text ?? currentKb?.text ?? "",
        preview: previewSource.preview,
      }
    : null;

  // 点击抽屉外的空白区域关闭预览；点击文件行（用于切换预览）不关闭
  useEffect(() => {
    if (!previewTarget) return;
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest("[data-preview-drawer]")) return;
      if (target.closest("[data-list-row]")) return;
      if (target.closest("[data-ask-box]")) return;
      setPreviewTarget(null);
    };
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, [previewTarget]);

  // 切换目录或知识库时清空勾选
  useEffect(() => {
    setSelectedRows(new Set());
  }, [openKb, folderPath]);

  // 二级文件列表的勾选项展示在底部对话框
  const selectedChips: AskChip[] = currentKb
    ? [...selectedRows]
        .filter((index) => index < visibleFiles.length)
        .sort((a, b) => a - b)
        .map((index) => {
          const node = visibleFiles[index];
          return {
            name: node.name,
            icon: node.children ? folderIcon : getFileIcon(node.name),
            onRemove: () =>
              setSelectedRows((prev) => {
                const next = new Set(prev);
                next.delete(index);
                return next;
              }),
          };
        })
    : [];

  // 搜索弹窗：汇总所有知识库中的文件
  const searchResults: SearchResult[] = [];
  items.forEach((kb) => {
    const walk = (list: KbFile[], path: number[], trail: string[]) => {
      list.forEach((node, index) => {
        if (node.children) {
          walk(node.children, [...path, index], [...trail, node.name]);
          return;
        }
        const key = `${kb.id}:${[...trail, node.name].join("/")}`;
        const openAt = () => {
          setSearchOpen(false);
          setOpenKb(kb.id);
          setFolderPath(path);
          setSelectedRows(new Set());
          setPreviewTarget({ path, index });
        };
        searchResults.push({
          key,
          name: node.name,
          pathLabel: [kb.name, ...trail].join(" / "),
          icon: getFileIcon(node.name),
          thumbnail: node.preview || undefined,
          onOpen: () => {
            markRecent(key);
            openAt();
          },
          onOpenFolder: () => {
            markRecent(key);
            openAt();
          },
        });
      });
    };
    walk(kb.files, [], []);
  });

  const handleImport = (files: File[], folder: boolean) => {
    if (files.length === 0) return;
    const now = new Date();
    const groups: { name: string; files: File[] }[] = [];

    if (folder) {
      const map = new Map<string, File[]>();
      files.forEach((file) => {
        const dir = file.webkitRelativePath.split("/")[0] || file.name;
        map.set(dir, [...(map.get(dir) ?? []), file]);
      });
      map.forEach((list, name) => groups.push({ name, files: list }));
    } else {
      files.forEach((file) => groups.push({ name: file.name, files: [file] }));
    }

    // 文件夹导入：保留内部目录结构，去掉与知识库同名的顶层目录
    const importEntries: TreeEntry[][] = groups.map((group) =>
      folder
        ? group.files.map((file) => {
            const parts = file.webkitRelativePath.split("/").filter(Boolean);
            return {
              file,
              parts: parts[0] === group.name ? parts.slice(1) : parts,
            };
          })
        : [],
    );

    const created: KnowledgeBase[] = groups.map((group, index) => ({
      id: `kb-${now.getTime()}-${index}`,
      name: group.name,
      size: group.files.reduce((sum, file) => sum + file.size, 0),
      date: formatDate(now),
      status: "parsing",
      text: "",
      files: folder
        ? buildTree(importEntries[index], formatDate(now))
        : group.files.map((file) => ({
            name: file.name,
            size: file.size,
            date: formatDate(now),
          })),
    }));

    setItems((prev) => [...prev, ...created]);

    groups.forEach(async (group, index) => {
      const id = created[index].id;
      try {
        const results = await Promise.all(
          group.files.map(async (file) => ({
            text: await extractText(file),
            preview: await extractPreview(file),
          })),
        );
        setItems((prev) =>
          prev.map((kb) =>
            kb.id === id
              ? {
                  ...kb,
                  status: "ready",
                  text: results.map((r) => r.text).join("\n\n"),
                  files: folder
                    ? applyTreeText(
                        kb.files,
                        "",
                        new Map(
                          importEntries[index].map((entry, i) => [
                            entry.parts.join("/"),
                            results[i] ?? { text: "", preview: "" },
                          ]),
                        ),
                      )
                    : kb.files.map((file, i) => ({
                        ...file,
                        text: results[i]?.text ?? "",
                        preview: results[i]?.preview ?? "",
                      })),
                }
              : kb,
          ),
        );
      } catch {
        setItems((prev) =>
          prev.map((kb) => (kb.id === id ? { ...kb, status: "error" } : kb)),
        );
      }
    });
  };

  const handleAddFiles = (files: File[], folder: boolean) => {
    if (!currentKb) return;
    const now = new Date();
    const date = formatDate(now);
    const id = currentKb.id;
    const addedSize = files.reduce((sum, file) => sum + file.size, 0);
    const targetPath = folderPath;
    const baseCount = resolvePath(currentKb.files, targetPath).length;

    // 文件夹保留目录结构，作为一个可进入的条目；普通文件直接平铺
    const entries: TreeEntry[] = folder
      ? files.map((file) => ({
          file,
          parts: file.webkitRelativePath.split("/").filter(Boolean),
        }))
      : [];
    const nodes: KbFile[] = folder
      ? buildTree(entries, date)
      : files.map((file) => ({
          name: file.name,
          size: file.size,
          date,
        }));

    setItems((prev) =>
      prev.map((kb) =>
        kb.id === id
          ? {
              ...kb,
              size: kb.size + addedSize,
              files: refreshFolderSizes(
                updateAtPath(kb.files, targetPath, (list) => [...list, ...nodes]),
              ),
              status: "parsing",
            }
          : kb,
      ),
    );

    Promise.all(
      files.map(async (file) => ({
        text: await extractText(file),
        preview: await extractPreview(file),
      })),
    )
      .then((results) => {
        const parsed = folder
          ? applyTreeText(
              nodes,
              "",
              new Map(
                entries.map((entry, i) => [
                  entry.parts.join("/"),
                  results[i] ?? { text: "", preview: "" },
                ]),
              ),
            )
          : nodes.map((node, i) => ({
              ...node,
              text: results[i]?.text ?? "",
              preview: results[i]?.preview ?? "",
            }));

        setItems((prev) =>
          prev.map((kb) =>
            kb.id === id
              ? {
                  ...kb,
                  status: "ready",
                  text: [kb.text, ...results.map((r) => r.text)]
                    .filter(Boolean)
                    .join("\n\n"),
                  files: refreshFolderSizes(
                    updateAtPath(kb.files, targetPath, (list) => [
                      ...list.slice(0, baseCount),
                      ...parsed,
                    ]),
                  ),
                }
              : kb,
          ),
        );
      })
      .catch(() =>
        setItems((prev) =>
          prev.map((kb) => (kb.id === id ? { ...kb, status: "error" } : kb)),
        ),
      );
  };

  return (
    <div className="relative h-screen bg-white overflow-hidden">
      {items.length > 0 ? (
        currentKb ? (
          <KnowledgeList
            title={currentKb.name}
            description={currentKb.description ?? ""}
            rows={visibleFiles.map((file) => ({
              name: file.name,
              size: formatSize(file.size),
              date: file.date,
              icon: file.children ? folderIcon : getFileIcon(file.name),
              preview: file.preview || undefined,
              bytes: file.size,
            }))}
            icon={folderIcon}
            crumbs={["知识库", currentKb.name, ...folderChain.map((f) => f.name)]}
            selectedRows={selectedRows}
            onSelectionChange={setSelectedRows}
            onSearch={() => setSearchOpen(true)}
            view={viewMode}
            onViewChange={setViewMode}
            onCreate={() => setCreateOpen(true)}
            onImportFolder={(files) => handleImport(files, true)}
            onUpload={handleAddFiles}
            onRename={(index, name) =>
              setItems((prev) =>
                prev.map((kb) =>
                  kb.id === currentKb.id
                    ? {
                        ...kb,
                        files: renameAtPath(kb.files, folderPath, index, name),
                      }
                    : kb,
                ),
              )
            }
            onRowClick={(index) => {
              const node = visibleFiles[index];
              if (!node) return;
              if (node.children) {
                setPreviewTarget(null);
                setFolderPath([...folderPath, index]);
              } else {
                markRecent(
                  `${currentKb.id}:${[
                    ...folderChain.map((f) => f.name),
                    node.name,
                  ].join("/")}`,
                );
                setPreviewTarget({ path: folderPath, index });
              }
            }}
            onCrumbClick={(index) => {
              setPreviewTarget(null);
              if (index === 0) {
                setFolderPath([]);
                setOpenKb(null);
              } else {
                setFolderPath(folderPath.slice(0, index - 1));
              }
            }}
            onBack={() => {
              setPreviewTarget(null);
              setFolderPath([]);
              setOpenKb(null);
            }}
            onDeleteSelected={(indices) => {
              const single =
                indices.length === 1 ? visibleFiles[indices[0]] : null;
              const isFolder = !!single?.children;
              setDeleteConfirm({
                title: single
                  ? isFolder
                    ? "确定删除文件夹？"
                    : "确定删除文件？"
                  : "确定删除所选内容？",
                description: single
                  ? isFolder
                    ? "删除后，文件夹中的内容将不可恢复。"
                    : "删除后，文件将不可恢复。"
                  : "删除后，所选内容将不可恢复。",
                onConfirm: () => {
                  const removedSize = indices.reduce(
                    (sum, index) => sum + (visibleFiles[index]?.size ?? 0),
                    0,
                  );
                  setItems((prev) =>
                    prev.map((kb) =>
                      kb.id === currentKb.id
                        ? {
                            ...kb,
                            size: Math.max(0, kb.size - removedSize),
                            files: refreshFolderSizes(
                              updateAtPath(kb.files, folderPath, (list) =>
                                list.filter((_, i) => !indices.includes(i)),
                              ),
                            ),
                          }
                        : kb,
                    ),
                  );
                  setSelectedRows(new Set());
                  setPreviewTarget(null);
                  setDeleteConfirm(null);
                },
              });
            }}
          />
        ) : (
          <KnowledgeList
            title="知识库"
            count={items.length}
            rows={items.map((kb) => ({
              name: kb.name,
              description: kb.description,
              bytes: kb.size,
              size:
                kb.status === "parsing"
                  ? "解析中…"
                  : kb.status === "error"
                    ? "解析失败"
                    : formatSize(kb.size),
              date: kb.date,
            }))}
            icon={kbFileIcon}
            crumbs={["知识库"]}
            selectedRows={selectedRows}
            onSelectionChange={setSelectedRows}
            onSearch={() => setSearchOpen(true)}
            view={viewMode}
            onViewChange={setViewMode}
            onCreate={() => setCreateOpen(true)}
            onImportFolder={(files) => handleImport(files, true)}
            onRename={(index, name) =>
              setItems((prev) =>
                prev.map((kb, i) => (i === index ? { ...kb, name } : kb)),
              )
            }
            onRowClick={(index) => {
              const kb = items[index];
              if (kb && kb.status === "ready") {
                setFolderPath([]);
                setPreviewTarget(null);
                setOpenKb(kb.id);
              }
            }}
            onReindex={(index) =>
              setItems((prev) =>
                prev.map((kb, i) => {
                  if (i !== index) return kb;
                  const collect = (list: KbFile[]): string[] =>
                    list.flatMap((node) =>
                      node.children ? collect(node.children) : [node.text ?? ""],
                    );
                  return {
                    ...kb,
                    status: "ready",
                    text: collect(kb.files).filter(Boolean).join("\n\n"),
                    files: refreshFolderSizes(kb.files),
                  };
                }),
              )
            }
            onEdit={(index) => setEditIndex(index)}
            onDelete={(index) =>
              setDeleteConfirm({
                title: "确定删除知识库？",
                description: "删除后，知识库中的文件将不可恢复。",
                onConfirm: () => {
                  setItems((prev) => prev.filter((_, i) => i !== index));
                  setDeleteConfirm(null);
                },
              })
            }
            onDeleteSelected={(indices) =>
              setDeleteConfirm({
                title: "确定删除所选知识库？",
                description: "删除后，知识库中的文件将不可恢复。",
                onConfirm: () => {
                  setItems((prev) =>
                    prev.filter((_, i) => !indices.includes(i)),
                  );
                  setSelectedRows(new Set());
                  setDeleteConfirm(null);
                },
              })
            }
          />
        )
      ) : (
        <EmptyState
          onCreate={() => setCreateOpen(true)}
          onImport={handleImport}
        />
      )}

      <AskInput
        shadow={items.length > 0}
        label={currentKb ? currentKb.name : "全部知识库"}
        drawerOpen={!!previewFile}
        chips={selectedChips}
        onSend={(text) => navigate("/knowledge/chat", { state: { text } })}
      />

      <FilePreviewDrawer
        file={previewFile}
        onClose={() => setPreviewTarget(null)}
      />

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        results={searchResults}
        recentKeys={recentKeys}
      />

      <CreateKnowledgeModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreate={(name, description) => {
          if (name) {
            const now = new Date();
            setItems((prev) => [
              ...prev,
              {
                id: `kb-${now.getTime()}`,
                name,
                description,
                size: 0,
                date: formatDate(now),
                status: "ready",
                text: "",
                files: [],
              },
            ]);
          }
          setCreateOpen(false);
        }}
      />

      <CreateKnowledgeModal
        open={editIndex !== null}
        mode="edit"
        initialName={editIndex !== null ? items[editIndex]?.name ?? "" : ""}
        initialDescription={
          editIndex !== null ? items[editIndex]?.description ?? "" : ""
        }
        onClose={() => setEditIndex(null)}
        onCreate={(name, description) => {
          if (editIndex === null) return;
          setItems((prev) =>
            prev.map((kb, i) =>
              i === editIndex ? { ...kb, name, description } : kb,
            ),
          );
          setEditIndex(null);
        }}
      />

      <DeleteConfirmModal
        open={!!deleteConfirm}
        title={deleteConfirm?.title ?? ""}
        description={deleteConfirm?.description ?? ""}
        onCancel={() => setDeleteConfirm(null)}
        onConfirm={() => deleteConfirm?.onConfirm()}
      />
    </div>
  );
}

type TreeEntry = { file: File; parts: string[] };

/** 按相对路径把文件构建成文件夹树，文件夹 size 为内部文件总和 */
function buildTree(entries: TreeEntry[], date: string): KbFile[] {
  const roots: KbFile[] = [];
  const folders = new Map<string, KbFile>();

  entries.forEach(({ file, parts }) => {
    if (parts.length === 0) return;
    let level = roots;
    let key = "";
    for (let i = 0; i < parts.length - 1; i++) {
      const name = parts[i];
      key = key ? `${key}/${name}` : name;
      let node = folders.get(key);
      if (!node) {
        node = { name, size: 0, date, children: [] };
        folders.set(key, node);
        level.push(node);
      }
      level = node.children!;
    }
    level.push({ name: parts[parts.length - 1], size: file.size, date });
  });

  const sum = (nodes: KbFile[]): number =>
    nodes.reduce(
      (total, node) =>
        total + (node.children ? sum(node.children) : node.size),
      0,
    );
  const fillSize = (nodes: KbFile[]) => {
    nodes.forEach((node) => {
      if (!node.children) return;
      fillSize(node.children);
      node.size = sum(node.children);
    });
  };
  fillSize(roots);
  return roots;
}

/** 按路径写入解析文本与图片预览 */
function applyTreeText(
  nodes: KbFile[],
  prefix: string,
  dataMap: Map<string, { text: string; preview: string }>,
): KbFile[] {
  return nodes.map((node) => {
    const key = prefix ? `${prefix}/${node.name}` : node.name;
    return node.children
      ? { ...node, children: applyTreeText(node.children, key, dataMap) }
      : {
          ...node,
          text: dataMap.get(key)?.text ?? "",
          preview: dataMap.get(key)?.preview ?? "",
        };
  });
}

/** 取某个文件夹路径下的直接子项 */
function resolvePath(files: KbFile[], path: number[]): KbFile[] {
  let list = files;
  for (const index of path) {
    const node = list[index];
    if (!node?.children) return [];
    list = node.children;
  }
  return list;
}

/** 更新某个文件夹路径下的直接子项列表 */
function updateAtPath(
  files: KbFile[],
  path: number[],
  updater: (list: KbFile[]) => KbFile[],
): KbFile[] {
  if (path.length === 0) return updater(files);
  const [head, ...rest] = path;
  return files.map((file, i) =>
    i === head && file.children
      ? { ...file, children: updateAtPath(file.children, rest, updater) }
      : file,
  );
}

/** 重命名某个文件夹路径下的子项 */
function renameAtPath(
  files: KbFile[],
  path: number[],
  index: number,
  name: string,
): KbFile[] {
  return updateAtPath(files, path, (list) =>
    list.map((file, i) => (i === index ? { ...file, name } : file)),
  );
}

/** 重新计算所有文件夹的大小 */
function refreshFolderSizes(nodes: KbFile[]): KbFile[] {
  return nodes.map((node) => {
    if (!node.children) return node;
    const children = refreshFolderSizes(node.children);
    return {
      ...node,
      children,
      size: children.reduce((sum, child) => sum + child.size, 0),
    };
  });
}

function EmptyState({
  onCreate,
  onImport,
}: {
  onCreate: () => void;
  onImport: (files: File[], folder: boolean) => void;
}) {
  const folderInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    folderInputRef.current?.setAttribute("webkitdirectory", "");
  }, []);

  const handleFiles = (files: FileList | null) => {
    const list = Array.from(files ?? []);
    if (list.length === 0) return;
    onImport(list, true);
  };

  return (
    <div
      className="h-full flex items-center justify-center"
      style={{ transform: "translateY(-27px)" }}
    >
      <div className="flex flex-col items-center" style={{ width: 420 }}>
        <img src={kbIcon} alt="" width={68} height={68} />

        <div
          className="flex flex-col items-center"
          style={{ marginTop: 24, gap: 12 }}
        >
          <h1
            style={{
              margin: 0,
              fontSize: 24,
              lineHeight: "32px",
              fontWeight: 600,
              color: "#000000",
              textAlign: "center",
            }}
          >
            还没有知识库
          </h1>
          <p
            style={{
              margin: 0,
              fontSize: 14,
              lineHeight: "20.3px",
              fontWeight: 400,
              color: "var(--text-secondary-2)",
              textAlign: "center",
            }}
          >
            将文档、图片等资料存入知识库后，AI回答时会直接引用这些内容。
            <br />
            支持PDF、DOCX、TXT、MD、JPG、PNG等常见格式。
          </p>
        </div>

        <div className="flex items-center" style={{ marginTop: 24, gap: 12 }}>
          <NewKnowledgeButton onClick={onCreate} />
          <button
            type="button"
            onClick={() => folderInputRef.current?.click()}
            style={{
              display: "flex",
              alignItems: "center",
              height: 36,
              padding: "8px 16px",
              background: "var(--bg-page)",
              borderRadius: 8,
              border: "none",
              cursor: "pointer",
              fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", system-ui',
              fontSize: 14,
              fontWeight: 500,
              lineHeight: "16.8px",
              color: "var(--text-secondary-2)",
            }}
          >
            从 NAS 文件导入
          </button>

          <input
            ref={folderInputRef}
            type="file"
            style={{ display: "none" }}
            onChange={(e) => {
              handleFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </div>
      </div>
    </div>
  );
}

function NewKnowledgeButton({ onClick }: { onClick: () => void }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        height: 36,
        padding: "8px 16px",
        background: hovered ? "#4338ca" : "var(--primary)",
        borderRadius: 8,
        border: "none",
        cursor: "pointer",
        fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", system-ui',
        fontSize: 14,
        fontWeight: 500,
        lineHeight: "16.8px",
        color: "var(--bg-card)",
      }}
    >
      <Plus size={14} strokeWidth={2} />
      新建知识库
    </button>
  );
}

function UploadMenu({
  onUpload,
}: {
  onUpload: (files: File[], folder: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    folderInputRef.current?.setAttribute("webkitdirectory", "");
  }, []);

  useEffect(() => {
    if (!open) return;
    const onMouseDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={menuRef} style={{ position: "relative" }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          height: 36,
          padding: "8px 16px",
          background: hovered ? "#4338ca" : "var(--primary)",
          borderRadius: 8,
          border: "none",
          cursor: "pointer",
          fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", system-ui',
          fontSize: 14,
          fontWeight: 500,
          lineHeight: "16.8px",
          color: "var(--bg-card)",
        }}
      >
        <FileUp size={14} strokeWidth={2} />
        上传文件
      </button>

      {open && (
        <div
          style={{
            position: "absolute",
            top: 40,
            right: 0,
            zIndex: 20,
            width: 160,
            padding: 4,
            background: "var(--bg-card)",
            borderRadius: 12,
            boxShadow: "0 2px 16px -4px rgba(24, 24, 26, 0.05)",
          }}
        >
          {[
            {
              label: "上传文件",
              icon: <FileUp size={16} strokeWidth={2} />,
              onClick: () => {
                setOpen(false);
                fileInputRef.current?.click();
              },
            },
            {
              label: "上传文件夹",
              icon: <FolderUp size={16} strokeWidth={2} />,
              onClick: () => {
                setOpen(false);
                folderInputRef.current?.click();
              },
            },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "var(--bg-page)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "var(--bg-card)";
              }}
              style={{
                width: 152,
                height: 40,
                padding: "10px 11px",
                display: "flex",
                alignItems: "center",
                gap: 6,
                background: "var(--bg-card)",
                border: "none",
                borderRadius: 8,
                cursor: "pointer",
                fontSize: 14,
                lineHeight: "20px",
                fontWeight: 400,
                color: "var(--text-primary-2)",
                textAlign: "left",
              }}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        multiple
        style={{ display: "none" }}
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = "";
          if (files.length > 0) onUpload(files, false);
        }}
      />
      <input
        ref={folderInputRef}
        type="file"
        multiple
        style={{ display: "none" }}
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = "";
          if (files.length > 0) onUpload(files, true);
        }}
      />
    </div>
  );
}

function NewKnowledgeMenu({
  onCreate,
  onImportFolder,
}: {
  onCreate: () => void;
  onImportFolder: (files: File[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    folderInputRef.current?.setAttribute("webkitdirectory", "");
  }, []);

  useEffect(() => {
    if (!open) return;
    const onMouseDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={menuRef} style={{ position: "relative" }}>
      <NewKnowledgeButton onClick={() => setOpen((v) => !v)} />

      {open && (
        <div
          style={{
            position: "absolute",
            top: 40,
            right: 0,
            zIndex: 20,
            width: 160,
            padding: 4,
            background: "var(--bg-card)",
            borderRadius: 12,
            boxShadow: "0 2px 16px -4px rgba(24, 24, 26, 0.05)",
          }}
        >
          {[
            {
              label: "新建知识库",
              icon: <Plus size={16} strokeWidth={2} />,
              onClick: () => {
                setOpen(false);
                onCreate();
              },
            },
            {
              label: "上传文件夹",
              icon: <FolderUp size={16} strokeWidth={2} />,
              onClick: () => {
                setOpen(false);
                folderInputRef.current?.click();
              },
            },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "var(--bg-page)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "var(--bg-card)";
              }}
              style={{
                width: 152,
                height: 40,
                padding: "10px 11px",
                display: "flex",
                alignItems: "center",
                gap: 6,
                background: "var(--bg-card)",
                border: "none",
                borderRadius: 8,
                cursor: "pointer",
                fontSize: 14,
                lineHeight: "20px",
                fontWeight: 400,
                color: "var(--text-primary-2)",
                textAlign: "left",
              }}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
      )}

      <input
        ref={folderInputRef}
        type="file"
        multiple
        style={{ display: "none" }}
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = "";
          if (files.length > 0) onImportFolder(files);
        }}
      />
    </div>
  );
}

function KnowledgeList({
  title,
  count,
  description,
  rows,
  icon,
  crumbs,
  onCreate,
  onImportFolder,
  onUpload,
  onRename,
  onDelete,
  onReindex,
  onEdit,
  onRowClick,
  onBack,
  onCrumbClick,
  selectedRows,
  onSelectionChange,
  onDeleteSelected,
  onSearch,
  view = "list",
  onViewChange,
}: {
  title: string;
  count?: number;
  description?: string;
  rows: {
    name: string;
    size: string;
    date: string;
    icon?: string;
    description?: string;
    /** 图片文件的预览图 */
    preview?: string;
    /** 文件字节数，用于按大小排序 */
    bytes?: number;
  }[];
  icon: string;
  crumbs: string[];
  onCreate: () => void;
  onImportFolder: (files: File[]) => void;
  onUpload?: (files: File[], folder: boolean) => void;
  onRename?: (index: number, name: string) => void;
  onDelete?: (index: number) => void;
  onReindex?: (index: number) => void;
  onEdit?: (index: number) => void;
  onRowClick?: (index: number) => void;
  onBack?: () => void;
  onCrumbClick?: (index: number) => void;
  selectedRows: Set<number>;
  onSelectionChange: (next: Set<number>) => void;
  onDeleteSelected?: (indices: number[]) => void;
  onSearch?: () => void;
  view?: "list" | "grid";
  onViewChange?: (view: "list" | "grid") => void;
}) {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [renamingIndex, setRenamingIndex] = useState<number | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    index: number;
  } | null>(null);
  const [selectAllHovered, setSelectAllHovered] = useState(false);
  const [hoveredCheckbox, setHoveredCheckbox] = useState<number | null>(null);
  // Shift 连选的锚点：只有按住 Shift 点击才会建立
  const anchorRef = useRef<number | null>(null);

  // Shift 点击：首次点击建立锚点，之后从锚点到当前项整段选中
  const handleShiftSelect = (index: number) => {
    if (anchorRef.current === null) {
      anchorRef.current = index;
      onSelectionChange(new Set([...selectedRows, sourceIndex(index)]));
      return;
    }
    const start = Math.min(anchorRef.current, index);
    const end = Math.max(anchorRef.current, index);
    const next = new Set(selectedRows);
    for (let i = start; i <= end; i += 1) next.add(sourceIndex(i));
    onSelectionChange(next);
  };

  // 选区清空后重置锚点
  useEffect(() => {
    if (selectedRows.size === 0) anchorRef.current = null;
  }, [selectedRows]);

  const handleRowClick = (e: React.MouseEvent, index: number) => {
    if (e.shiftKey) {
      handleShiftSelect(index);
      return;
    }
    onRowClick?.(sourceIndex(index));
  };

  // 双击切换选中（网格视图兼作固定悬浮色）
  const toggleSelect = (index: number) => {
    const target = sourceIndex(index);
    const next = new Set(selectedRows);
    if (next.has(target)) next.delete(target);
    else next.add(target);
    onSelectionChange(next);
  };

  // 排序菜单（Figma 17-7262）：字段 + 升降序
  type SortKey = "name" | "type" | "size" | "date";
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [sortMenu, setSortMenu] = useState<{ x: number; y: number } | null>(
    null,
  );

  // 展示顺序（排序后仍保留源索引，增删改按源索引回写）
  const displayIndexes = useMemo(() => {
    const types = rows.map((row) => {
      const ext = row.name.split(".").pop() ?? "";
      return ext.toLowerCase();
    });
    return rows
      .map((_, i) => i)
      .sort((a, b) => {
        let cmp = 0;
        if (sortKey === "name") {
          cmp = rows[a].name.localeCompare(rows[b].name, "zh-Hans-CN", {
            numeric: true,
          });
        } else if (sortKey === "type") {
          cmp =
            types[a].localeCompare(types[b], "zh-Hans-CN", { numeric: true }) ||
            rows[a].name.localeCompare(rows[b].name, "zh-Hans-CN", {
              numeric: true,
            });
        } else if (sortKey === "size") {
          cmp = (rows[a].bytes ?? 0) - (rows[b].bytes ?? 0);
        } else {
          cmp = rows[a].date.localeCompare(rows[b].date);
        }
        return sortDir === "asc" ? cmp : -cmp;
      });
  }, [rows, sortKey, sortDir]);

  // 排序菜单：点击外部、滚动或 Esc 关闭
  useEffect(() => {
    if (!sortMenu) return;
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-sort-menu]")) return;
      setSortMenu(null);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSortMenu(null);
    };
    const onScroll = () => setSortMenu(null);
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("scroll", onScroll, true);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("scroll", onScroll, true);
    };
  }, [sortMenu]);

  const sourceIndex = (position: number) =>
    displayIndexes[position] ?? position;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || hoveredRow === null) return;
      if (renamingIndex !== null) return;
      const el = document.activeElement;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA")) return;
      const row = rows[sourceIndex(hoveredRow)];
      if (!row) return;
      e.preventDefault();
      setRenamingIndex(hoveredRow);
      setRenameValue(row.name);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [hoveredRow, renamingIndex, rows]);

  const commitRename = () => {
    if (renamingIndex === null) return;
    const name = renameValue.trim();
    if (name && name !== rows[sourceIndex(renamingIndex)]?.name) {
      onRename?.(sourceIndex(renamingIndex), name);
    }
    setRenamingIndex(null);
  };

  // 右键菜单：点击外部、滚动或 Esc 关闭
  useEffect(() => {
    if (!contextMenu) return;
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-row-context-menu]")) return;
      setContextMenu(null);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setContextMenu(null);
    };
    const onScroll = () => setContextMenu(null);
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("scroll", onScroll, true);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("scroll", onScroll, true);
    };
  }, [contextMenu]);

  // 知识库列表的右键菜单（Figma 3188-19444）；文件列表保留重命名/删除
  const contextItems: {
    label: string;
    icon?: React.ReactNode;
    onClick: () => void;
  }[] = contextMenu
    ? onDelete
      ? [
          {
            label: "重新索引",
            icon: <RefreshCw size={16} strokeWidth={1.6} />,
            onClick: () => onReindex?.(sourceIndex(contextMenu.index)),
          },
          {
            label: "编辑",
            icon: <SquarePen size={16} strokeWidth={1.6} />,
            onClick: () => onEdit?.(sourceIndex(contextMenu.index)),
          },
          {
            label: "删除知识库",
            icon: <Trash2 size={16} strokeWidth={1.6} />,
            onClick: () => onDelete(sourceIndex(contextMenu.index)),
          },
        ]
      : [
          onRename
            ? {
                label: "重命名",
                onClick: () => {
                  setRenamingIndex(contextMenu.index);
                  setRenameValue(
                    rows[sourceIndex(contextMenu.index)]?.name ?? "",
                  );
                  setHoveredRow(contextMenu.index);
                },
              }
            : null,
          onDeleteSelected
            ? {
                label: "删除",
                onClick: () =>
                  onDeleteSelected([sourceIndex(contextMenu.index)]),
              }
            : null,
        ].filter(
          (item): item is { label: string; onClick: () => void } =>
            item !== null,
        )
    : [];

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div style={{ padding: "24px 32px" }}>
        <div
          style={{
            height: 36,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <h1
            style={{
              margin: 0,
              fontSize: 24,
              lineHeight: "33.6px",
              fontWeight: 600,
              color: "var(--text-title)",
            }}
          >
            {title}
          </h1>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <IconButton label="刷新" onClick={() => window.location.reload()}>
              <RefreshCw size={14} strokeWidth={1.7} color="var(--text-primary-2)" />
            </IconButton>
            <IconButton label="搜索" onClick={onSearch}>
              <Search size={14} strokeWidth={1.7} color="var(--text-primary-2)" />
            </IconButton>
            {onUpload ? (
              <UploadMenu onUpload={onUpload} />
            ) : (
              <NewKnowledgeMenu
                onCreate={onCreate}
                onImportFolder={onImportFolder}
              />
            )}
          </div>
        </div>

        {(description !== undefined || count !== undefined) && (
          <div
            style={{
              marginTop: 8,
              height: 20,
              display: "flex",
              alignItems: "center",
              gap: 8,
              minWidth: 0,
            }}
          >
            {description ? (
              <span
                style={{
                  fontSize: 14,
                  lineHeight: "19.6px",
                  color: "var(--text-primary)",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  minWidth: 0,
                }}
              >
                {description}
              </span>
            ) : count !== undefined ? (
              <>
                <span
                  style={{
                    fontSize: 14,
                    lineHeight: "19.6px",
                    color: "var(--text-primary)",
                    whiteSpace: "nowrap",
                  }}
                >
                  已配置知识库
                </span>
                <span
                  style={{
                    width: 4,
                    height: 4,
                    borderRadius: "50%",
                    background: "#94a3b8",
                    flexShrink: 0,
                  }}
                />
                <span
                  style={{
                    fontSize: 14,
                    lineHeight: "19.6px",
                    fontWeight: 600,
                    color: "var(--primary)",
                    whiteSpace: "nowrap",
                  }}
                >
                  {count} 个
                </span>
              </>
            ) : null}
          </div>
        )}
      </div>

      <div style={{ marginTop: 1, marginLeft: 32, marginRight: 32 }}>
        {/* 面包屑 + 视图切换 */}
        <div
          style={{
            height: 52,
            paddingLeft: 16,
            paddingRight: 17,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{ display: "flex", alignItems: "center", gap: "13.52px" }}
          >
            {crumbs.map((crumb, i) => {
              const isLast = i === crumbs.length - 1;
              return (
                <Fragment key={crumb + i}>
                  {i > 0 && (
                    <span
                      style={{
                        fontSize: 18.0273,
                        lineHeight: "25.2382px",
                        color: "var(--text-version)",
                      }}
                    >
                      /
                    </span>
                  )}
                  <span
                    onClick={
                      isLast
                        ? undefined
                        : () =>
                            onCrumbClick
                              ? onCrumbClick(i)
                              : onBack?.()
                    }
                    onMouseEnter={(e) => {
                      if (!isLast) e.currentTarget.style.color = "var(--text-primary-2)";
                    }}
                    onMouseLeave={(e) => {
                      if (!isLast) e.currentTarget.style.color = "var(--text-tertiary)";
                    }}
                    style={{
                      fontSize: 15.7738,
                      lineHeight: "22.0834px",
                      color: isLast ? "var(--text-primary-2)" : "var(--text-tertiary)",
                      cursor:
                        !isLast && (onCrumbClick || onBack)
                          ? "pointer"
                          : "default",
                    }}
                  >
                    {crumb}
                  </span>
                </Fragment>
              );
            })}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {selectedRows.size > 0 && onDeleteSelected && (
              <button
                type="button"
                aria-label="删除所选"
                onClick={() =>
                  onDeleteSelected([...selectedRows].sort((a, b) => a - b))
                }
                style={{
                  height: 34,
                  padding: "4px 12px 4px 4px",
                  display: "flex",
                  alignItems: "center",
                  background: "#feefef",
                  border: "1px solid #fbcece",
                  borderRadius: 8,
                  boxShadow: "0 2px 16px -4px rgba(24, 24, 26, 0.05)",
                  cursor: "pointer",
                }}
              >
                <span
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 6,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Trash2 size={14} strokeWidth={2} color="#f35d5d" />
                </span>
                <span
                  style={{
                    fontSize: 12,
                    lineHeight: "14.52px",
                    fontWeight: 400,
                    color: "#f35d5d",
                  }}
                >
                  删除
                </span>
              </button>
            )}

            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <button
                type="button"
                aria-label="排序"
                aria-pressed={sortMenu !== null}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "#ececf1";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "var(--bg-page)";
                }}
                onClick={(e) => {
                  if (sortMenu) {
                    setSortMenu(null);
                    return;
                  }
                  const rect = e.currentTarget.getBoundingClientRect();
                  setSortMenu({
                    x: Math.min(rect.right - 148, window.innerWidth - 148 - 8),
                    y: rect.bottom + 8,
                  });
                }}
                style={{
                  width: 32,
                  height: 32,
                  padding: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "var(--bg-page)",
                  border: "none",
                  borderRadius: 8,
                  cursor: "pointer",
                }}
              >
                {sortDir === "asc" ? (
                  <ArrowUpNarrowWide size={14} strokeWidth={1.7} color="var(--text-primary-2)" />
                ) : (
                  <ArrowDownNarrowWide
                    size={14}
                    strokeWidth={1.7}
                    color="var(--text-primary-2)"
                  />
                )}
              </button>

              <div
                style={{
                  width: 60,
                  height: 34,
                  padding: 4,
                  borderRadius: 8,
                  background: "var(--bg-page)",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                {(
                  [
                    { mode: "list", label: "列表视图", icon: <List size={14} strokeWidth={2} color="#000000" /> },
                    { mode: "grid", label: "网格视图", icon: <LayoutGrid size={14} strokeWidth={2} color="#000000" /> },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.mode}
                    type="button"
                    aria-label={item.label}
                    aria-pressed={view === item.mode}
                    onClick={() => onViewChange?.(item.mode)}
                    style={{
                      width: 26,
                      height: 26,
                      padding: 0,
                      border: "none",
                      borderRadius: 6,
                      background: view === item.mode ? "var(--bg-card)" : "transparent",
                      boxShadow:
                        view === item.mode
                          ? "0 1px 2px rgba(0, 0, 0, 0.031)"
                          : "none",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                    }}
                  >
                    {item.icon}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 网格视图 */}
        {view === "grid" && (
          <div style={{ padding: "0 16px", marginTop: 8 }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(129px, 1fr))",
                columnGap: 12,
                rowGap: 16,
              }}
            >
              {displayIndexes.map((src, index) => {
                const row = rows[src];
                return (
                <div
                  key={index}
                  data-list-row=""
                  onClick={(e) => handleRowClick(e, index)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    setHoveredRow(index);
                    if (!selectedRows.has(src)) {
                      const next = new Set(selectedRows);
                      next.add(index);
                      onSelectionChange(next);
                    }
                    setContextMenu({
                      x: Math.min(e.clientX, window.innerWidth - 148 - 8),
                      y: Math.min(e.clientY, window.innerHeight - 88 - 8),
                      index,
                    });
                  }}
                  onDoubleClick={() => toggleSelect(index)}
                  onMouseEnter={() => setHoveredRow(index)}
                  onMouseLeave={() => setHoveredRow(null)}
                  style={{
                    height: 162,
                    padding: "24px 8px",
                    borderRadius: 16,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 16,
                    background:
                      hoveredRow === index || selectedRows.has(src)
                        ? "var(--bg-page)"
                        : "transparent",
                    cursor: onRowClick ? "pointer" : "default",
                    minWidth: 0,
                  }}
                >
                  {row.preview ? (
                    <img
                      src={row.preview}
                      alt=""
                      style={{
                        width: 76,
                        height: 76,
                        objectFit: "contain",
                        borderRadius: 8,
                        flexShrink: 0,
                      }}
                    />
                  ) : (
                    <img
                      src={row.icon ?? icon}
                      alt=""
                      width={76}
                      height={76}
                      style={{ flexShrink: 0 }}
                    />
                  )}
                  {renamingIndex === index ? (
                    <input
                      autoFocus
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      onMouseDown={(e) => e.stopPropagation()}
                      onBlur={commitRename}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          commitRename();
                        } else if (e.key === "Escape") {
                          e.stopPropagation();
                          setRenamingIndex(null);
                        }
                      }}
                      style={{
                        width: "100%",
                        fontSize: 16,
                        lineHeight: "22px",
                        color: "#0b0b0c",
                        background: "var(--bg-card)",
                        border: "1px solid #d9d9dd",
                        borderRadius: 4,
                        padding: "0 6px",
                        outline: "none",
                        textAlign: "center",
                      }}
                    />
                  ) : (
                    <span
                      style={{
                        width: "100%",
                        fontSize: 16,
                        fontWeight: 400,
                        lineHeight: "22px",
                        color: "#0b0b0c",
                        textAlign: "center",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {row.name}
                    </span>
                  )}
                </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 表头 */}
        {view === "list" && (
        <>
        <div
          style={{
            height: 50,
            padding: "0 16px",
            display: "flex",
            alignItems: "center",
          }}
        >
          <div
            style={{
              width: 695,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span
              style={{
                width: 24,
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <button
                type="button"
                aria-label="全选"
                aria-pressed={rows.length > 0 && selectedRows.size === rows.length}
                onClick={() => {
                  onSelectionChange(
                    rows.length > 0 && selectedRows.size === rows.length
                      ? new Set()
                      : new Set(rows.map((_, i) => i)),
                  );
                }}
                onMouseEnter={() => setSelectAllHovered(true)}
                onMouseLeave={() => setSelectAllHovered(false)}
                style={{
                  width: 17,
                height: 17,
                padding: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 4.5,
                border:
                  rows.length > 0 && selectedRows.size === rows.length
                    ? "none"
                    : "1.13px solid #d9d9dd",
                background:
                  rows.length > 0 && selectedRows.size === rows.length
                    ? "var(--primary)"
                    : selectAllHovered
                      ? "var(--bg-page)"
                      : "var(--bg-card)",
                flexShrink: 0,
                cursor: "pointer",
              }}
            >
              {rows.length > 0 && selectedRows.size === rows.length && (
                <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                  <path
                    d="M2.5 6.2L4.8 8.5L9.5 3.8"
                    stroke="var(--bg-card)"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </button>
            </span>
            <span
              style={{
                fontSize: 15.7738,
                lineHeight: "22.534px",
                color: "var(--text-tertiary)",
              }}
            >
              名称
            </span>
            {/* 文件名排序指示（Figma 2545-42864） */}
            <button
              type="button"
              aria-label="按文件名排序"
              aria-pressed={sortKey === "name"}
              onClick={() => {
                setSortKey("name");
                setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
              }}
              style={{
                width: 8,
                height: 16,
                padding: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 2,
                background: "transparent",
                border: "none",
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              <svg width="6" height="5" viewBox="0 0 6 5" fill="none">
                <path
                  d="M3 0L6 5H0L3 0Z"
                  fill={
                    sortKey === "name" && sortDir === "asc"
                      ? "var(--text-primary-2)"
                      : "var(--text-tertiary)"
                  }
                />
              </svg>
              <svg width="6" height="5" viewBox="0 0 6 5" fill="none">
                <path
                  d="M3 5L0 0H6L3 5Z"
                  fill={
                    sortKey === "name" && sortDir === "desc"
                      ? "var(--text-primary-2)"
                      : "#d9d9dd"
                  }
                />
              </svg>
            </button>
          </div>
          <span
            style={{
              width: 141,
              fontSize: 13.5204,
              lineHeight: "22.534px",
              color: "var(--text-tertiary)",
            }}
          >
            文件大小
          </span>
          <span
            style={{
              width: 135,
              fontSize: 13.5204,
              lineHeight: "22.534px",
              color: "var(--text-tertiary)",
            }}
          >
            上传日期
          </span>
        </div>

        {/* 文件行 */}
        {displayIndexes.map((src, index) => {
          const row = rows[src];
          return (
          <div
            key={index}
            data-list-row=""
            onClick={(e) => handleRowClick(e, index)}
            onContextMenu={(e) => {
              e.preventDefault();
              setHoveredRow(index);
              if (!selectedRows.has(src)) {
                const next = new Set(selectedRows);
                next.add(src);
                onSelectionChange(next);
              }
              setContextMenu({
                x: Math.min(e.clientX, window.innerWidth - 148 - 8),
                y: Math.min(e.clientY, window.innerHeight - 88 - 8),
                index,
              });
            }}
            onDoubleClick={() => toggleSelect(index)}
            onMouseEnter={() => setHoveredRow(index)}
            onMouseLeave={() => setHoveredRow(null)}
            style={{
              height: 52,
              padding: "12px 16px",
              borderBottom: "1px solid #f4f4f7",
              display: "flex",
              alignItems: "center",
              background:
                hoveredRow === index || selectedRows.has(src)
                  ? "var(--bg-page)"
                  : "var(--bg-card)",
              cursor: onRowClick ? "pointer" : "default",
            }}
          >
            <div
              style={{
                width: 695,
                display: "flex",
                alignItems: "center",
                minWidth: 0,
              }}
            >
              <span
                style={{
                  width: 24,
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {(hoveredRow === index || selectedRows.has(src)) && (
                  <button
                    type="button"
                    aria-label="选择"
                    aria-pressed={selectedRows.has(src)}
                    onClick={(e) => {
                      e.stopPropagation();
                      const next = new Set(selectedRows);
                      if (next.has(src)) next.delete(src);
                      else next.add(src);
                      onSelectionChange(next);
                    }}
                    onMouseEnter={() => setHoveredCheckbox(index)}
                    onMouseLeave={() => setHoveredCheckbox(null)}
                    style={{
                      width: 16,
                      height: 16,
                      padding: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: selectedRows.has(src)
                        ? "var(--primary)"
                        : hoveredCheckbox === index
                          ? "var(--bg-page)"
                          : "var(--bg-card)",
                      border: selectedRows.has(src)
                        ? "none"
                        : "1.13px solid #d9d9dd",
                      borderRadius: 4,
                      cursor: "pointer",
                    }}
                  >
                    {selectedRows.has(src) && (
                      <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                        <path
                          d="M2.5 6.2L4.8 8.5L9.5 3.8"
                          stroke="var(--bg-card)"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </button>
                )}
              </span>
              {row.preview ? (
                <img
                  src={row.preview}
                  alt=""
                  width={24}
                  style={{
                    marginLeft: 8,
                    flexShrink: 0,
                    height: "auto",
                    maxHeight: 32,
                    objectFit: "contain",
                  }}
                />
              ) : (
                <img
                  src={row.icon ?? icon}
                  alt=""
                  width={24}
                  height={24}
                  style={{ marginLeft: 8, flexShrink: 0 }}
                />
              )}
              {renamingIndex === index ? (
                <input
                  autoFocus
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  onMouseDown={(e) => e.stopPropagation()}
                  onBlur={commitRename}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      commitRename();
                    } else if (e.key === "Escape") {
                      e.stopPropagation();
                      setRenamingIndex(null);
                    }
                  }}
                  style={{
                    marginLeft: 8,
                    flex: 1,
                    minWidth: 120,
                    maxWidth: 420,
                    fontSize: 15.7738,
                    lineHeight: "22.534px",
                    color: "var(--text-primary-2)",
                    background: "var(--bg-card)",
                    border: "1px solid #d9d9dd",
                    borderRadius: 4,
                    padding: "0 6px",
                    outline: "none",
                  }}
                />
              ) : (
                <div
                  style={{
                    marginLeft: 8,
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    flex: 1,
                    minWidth: 0,
                  }}
                >
                  <span
                    style={{
                      fontSize: 15.7738,
                      lineHeight: "22.534px",
                      color: "var(--text-primary-2)",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    {row.name}
                  </span>
                  {hoveredRow === index && row.description && (
                    <span
                      style={{
                        fontSize: 14,
                        fontWeight: 400,
                        lineHeight: "20px",
                        color: "var(--text-tertiary)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        minWidth: 0,
                        flex: 1,
                      }}
                    >
                      {row.description}
                    </span>
                  )}
                </div>
              )}
            </div>
            <span
              style={{
                width: 141,
                fontSize: 14,
                lineHeight: "19.6px",
                color: "var(--text-secondary-2)",
              }}
            >
              {row.size}
            </span>
            <span
              style={{
                width: 135,
                fontSize: 14,
                lineHeight: "19.6px",
                color: "var(--text-secondary-2)",
              }}
            >
              {row.date}
            </span>
          </div>
          );
        })}
        </>
        )}
      </div>

      {sortMenu && (
        <div
          data-sort-menu=""
          style={{
            position: "fixed",
            left: sortMenu.x,
            top: sortMenu.y,
            zIndex: 60,
            width: 148,
            padding: 4,
            background: "var(--bg-card)",
            borderRadius: 12,
            boxShadow: "inset 0 0 0 1px #f4f4f7, 0 2px 16px -4px rgba(24, 24, 26, 0.05)",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {(
              [
                { key: "name", label: "文件名" },
                { key: "type", label: "类型" },
                { key: "size", label: "大小" },
                { key: "date", label: "创建时间" },
              ] as { key: SortKey; label: string }[]
            ).map((field) => (
              <button
                key={field.key}
                type="button"
                onClick={() => {
                  setSortKey(field.key);
                  setSortMenu(null);
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "#f5f6fa";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "var(--bg-card)";
                }}
                style={{
                  width: 140,
                  height: 40,
                  padding: "10px 12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                  background: "var(--bg-card)",
                  border: "none",
                  borderRadius: 8,
                  cursor: "pointer",
                  fontSize: 14,
                  fontWeight: 500,
                  lineHeight: "20px",
                  color: "var(--text-primary-2)",
                  textAlign: "left",
                }}
              >
                {field.label}
                {sortKey === field.key && (
                  <svg width="12" height="8" viewBox="0 0 12 8" fill="none">
                    <path
                      d="M1 4L4.5 7L11 1"
                      stroke="var(--primary)"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </button>
            ))}

            <div style={{ height: 1, background: "#f5f5f5" }} />

            {(
              [
                { dir: "asc", label: "升序" },
                { dir: "desc", label: "降序" },
              ] as { dir: "asc" | "desc"; label: string }[]
            ).map((item) => (
              <button
                key={item.dir}
                type="button"
                onClick={() => {
                  setSortDir(item.dir);
                  setSortMenu(null);
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "#f5f6fa";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "var(--bg-card)";
                }}
                style={{
                  width: 140,
                  height: 40,
                  padding: "10px 12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                  background: "var(--bg-card)",
                  border: "none",
                  borderRadius: 8,
                  cursor: "pointer",
                  fontSize: 14,
                  fontWeight: 500,
                  lineHeight: "20px",
                  color: "var(--text-primary-2)",
                  textAlign: "left",
                }}
              >
                {item.label}
                {sortDir === item.dir && (
                  <svg width="12" height="8" viewBox="0 0 12 8" fill="none">
                    <path
                      d="M1 4L4.5 7L11 1"
                      stroke="var(--primary)"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {contextMenu && (
        <div
          data-row-context-menu=""
          style={{
            position: "fixed",
            left: contextMenu.x,
            top: contextMenu.y,
            zIndex: 60,
            width: onDelete ? 160 : 148,
            padding: 4,
            background: "var(--bg-card)",
            borderRadius: 12,
            boxShadow: "0 2px 16px -4px rgba(24, 24, 26, 0.05)",
          }}
        >
          {contextItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                const action = item.onClick;
                setContextMenu(null);
                action();
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#f5f6fa";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "var(--bg-card)";
              }}
              style={{
                width: onDelete ? 152 : 140,
                height: 40,
                padding: "10px 11px",
                display: "flex",
                alignItems: "center",
                gap: 6,
                background: "var(--bg-card)",
                border: "none",
                borderRadius: 8,
                cursor: "pointer",
                fontSize: 14,
                lineHeight: "20px",
                fontWeight: 400,
                color: "var(--text-primary-2)",
                textAlign: "left",
              }}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function IconButton({
  label,
  children,
  onClick,
}: {
  label: string;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: 36,
        height: 36,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: hovered ? "var(--bg-page)" : "var(--bg-card)",
        borderRadius: 8,
        border: "none",
        boxShadow: `inset 0 0 0 1px ${hovered ? "var(--bg-page)" : "var(--border-default)"}`,
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  );
}

function AskInput({
  shadow,
  label,
  drawerOpen,
  chips,
  onSend,
}: {
  shadow?: boolean;
  label?: string;
  drawerOpen?: boolean;
  chips?: AskChip[];
  onSend?: (text: string) => void;
}) {
  return (
    <div
      data-ask-box=""
      style={{
        position: "absolute",
        left: 0,
        right: drawerOpen ? 507 : 0,
        bottom: 16,
        padding: "0 32px",
        display: "flex",
        justifyContent: "center",
        transition: "right 0.24s ease",
      }}
    >
      <div style={{ width: "100%", maxWidth: 860 }}>
        <AskBox
          boxShadow={
            shadow ? "0 4px 24px -12px rgba(0, 0, 0, 0.12)" : "none"
          }
          label={label}
          chips={chips}
          onSend={onSend}
        />
      </div>
    </div>
  );
}
