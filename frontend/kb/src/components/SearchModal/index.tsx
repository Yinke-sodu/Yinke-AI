import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { FolderOpen, Search } from "lucide-react";

export interface SearchResult {
  key: string;
  name: string;
  pathLabel: string;
  icon: string;
  thumbnail?: string;
  onOpen: () => void;
  onOpenFolder: () => void;
}

export default function SearchModal({
  open,
  onClose,
  results,
  recentKeys,
}: {
  open: boolean;
  onClose: () => void;
  results: SearchResult[];
  recentKeys: string[];
}) {
  const [query, setQuery] = useState("");
  const [hovered, setHovered] = useState<string | null>(null);
  const [thumb, setThumb] = useState<{
    src: string;
    rowTop: number;
    left: number;
  } | null>(null);
  const [thumbHeight, setThumbHeight] = useState(0);
  const [tip, setTip] = useState<{ left: number; top: number } | null>(null);
  const thumbRef = useRef<HTMLDivElement>(null);

  // 缩略图高度随图片比例自适应，再据此调整悬浮位置
  useLayoutEffect(() => {
    if (thumb && thumbRef.current) {
      setThumbHeight(thumbRef.current.offsetHeight);
    }
  }, [thumb, thumbHeight]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setThumb(null);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const keyword = query.trim().toLowerCase();

  // 未输入时默认展示最近打开的文件，没有记录则展示全部文件
  const recent = useMemo(() => {
    const map = new Map(results.map((item) => [item.key, item]));
    return recentKeys
      .map((key) => map.get(key))
      .filter((item): item is SearchResult => Boolean(item));
  }, [results, recentKeys]);

  const filtered = useMemo(() => {
    if (!keyword) return recent.length > 0 ? recent : results;
    return results.filter(
      (item) =>
        item.name.toLowerCase().includes(keyword) ||
        item.pathLabel.toLowerCase().includes(keyword),
    );
  }, [keyword, results, recent]);

  const sectionLabel = keyword ? "搜索结果" : "最近文件";

  // 将命中的关键字高亮为主题色
  const highlight = (text: string) => {
    if (!keyword) return text;
    const lower = text.toLowerCase();
    const parts: ReactNode[] = [];
    let start = 0;
    let index = lower.indexOf(keyword, start);
    while (index !== -1) {
      if (index > start) parts.push(text.slice(start, index));
      parts.push(
        <span key={`${index}-${parts.length}`} style={{ color: "var(--primary)" }}>
          {text.slice(index, index + keyword.length)}
        </span>,
      );
      start = index + keyword.length;
      index = lower.indexOf(keyword, start);
    }
    if (start < text.length) parts.push(text.slice(start));
    return parts;
  };

  if (!open) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0, 0, 0, 0.12)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
      }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="搜索文件"
        style={{
          width: 640,
          height: 460,
          padding: 24,
          display: "flex",
          flexDirection: "column",
          background: "var(--bg-card)",
          borderRadius: 16,
          boxShadow: "0 12px 30px rgba(15, 23, 42, 0.078)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            width: "100%",
            height: 48,
            padding: "14px",
            display: "flex",
            alignItems: "center",
            gap: 12,
            background: "var(--bg-page)",
            borderRadius: 8,
            flexShrink: 0,
          }}
        >
          <Search size={20} strokeWidth={2} color="var(--text-tertiary)" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索文件"
            className="placeholder:text-[#a4a3aa]"
            style={{
              flex: 1,
              minWidth: 0,
              padding: 0,
              border: "none",
              outline: "none",
              background: "transparent",
              fontSize: 14,
              lineHeight: "20px",
              fontWeight: 500,
              color: "var(--text-primary-2)",
            }}
          />
        </div>

        <div
          style={{
            marginTop: 20,
            height: 32,
            display: "flex",
            alignItems: "center",
            flexShrink: 0,
          }}
        >
          <span
            style={{
              fontSize: 13,
              lineHeight: "15.6px",
              fontWeight: 400,
              color: "var(--text-secondary-2)",
            }}
          >
            {sectionLabel}
          </span>
        </div>

        <div
          className="no-scrollbar"
          style={{
            marginTop: 12,
            flex: 1,
            minHeight: 0,
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {filtered.length === 0 ? (
            <div
              style={{
                height: 120,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 13,
                color: "var(--text-tertiary)",
              }}
            >
              未找到相关文件
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.key}
                onClick={item.onOpen}
                onMouseEnter={(e) => {
                  setHovered(item.key);
                  if (!item.thumbnail) {
                    setThumb(null);
                    return;
                  }
                  const rowRect = e.currentTarget.getBoundingClientRect();
                  const dlgRect = e.currentTarget
                    .closest('[role="dialog"]')
                    ?.getBoundingClientRect();
                  setThumb({
                    src: item.thumbnail,
                    rowTop: rowRect.top,
                    left: Math.min(
                      (dlgRect?.right ?? rowRect.right) + 4,
                      window.innerWidth - 348,
                    ),
                  });
                  setThumbHeight(0);
                }}
                onMouseLeave={() => {
                  setHovered(null);
                  setThumb(null);
                  setTip(null);
                }}
                style={{
                  height: 60,
                  padding: 10,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                  background:
                    hovered === item.key ? "var(--bg-page)" : "var(--bg-card)",
                  borderRadius: 8,
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    flex: 1,
                    minWidth: 0,
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <img
                    src={item.icon}
                    alt=""
                    width={20}
                    height={20}
                    style={{ flexShrink: 0, alignSelf: "flex-start" }}
                  />
                  <div
                    style={{
                      flex: 1,
                      minWidth: 0,
                      display: "flex",
                      flexDirection: "column",
                      gap: 4,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 14,
                        lineHeight: "20px",
                        fontWeight: 500,
                        color: "var(--text-primary-2)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {highlight(item.name)}
                    </span>
                    <span
                      style={{
                        fontSize: 12,
                        lineHeight: "16px",
                        fontWeight: 400,
                        color: "var(--text-tertiary)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {highlight(item.pathLabel)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  aria-label={`打开所在目录 ${item.name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    item.onOpenFolder();
                  }}
                  onMouseEnter={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    setTip({
                      left: Math.max(
                        50,
                        Math.min(
                          rect.left + rect.width / 2,
                          window.innerWidth - 50,
                        ),
                      ),
                      top: rect.top - 31,
                    });
                  }}
                  onMouseLeave={() => setTip(null)}
                  style={{
                    width: 32,
                    height: 32,
                    padding: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "var(--bg-card)",
                    border: "none",
                    borderRadius: 8,
                    cursor: "pointer",
                    flexShrink: 0,
                    visibility: hovered === item.key ? "visible" : "hidden",
                  }}
                >
                  <FolderOpen size={14} strokeWidth={2} color="var(--text-primary-2)" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {thumb && (
        <div
          ref={thumbRef}
          style={{
            position: "fixed",
            top: Math.max(
              8,
              Math.min(thumb.rowTop, window.innerHeight - thumbHeight - 8),
            ),
            left: thumb.left,
            width: 340,
            padding: 8,
            background: "var(--bg-card)",
            borderRadius: 16,
            boxShadow: "0 2px 16px -4px rgba(24, 24, 26, 0.05)",
            zIndex: 60,
            pointerEvents: "none",
          }}
        >
          <img
            src={thumb.src}
            alt=""
            onLoad={() => setThumbHeight(thumbRef.current?.offsetHeight ?? 0)}
            style={{
              width: "100%",
              height: "auto",
              borderRadius: 8,
              display: "block",
            }}
          />
        </div>
      )}
      {tip && (
        <div
          style={{
            position: "fixed",
            left: tip.left,
            top: tip.top,
            transform: "translateX(-50%)",
            padding: "4px 6px",
            background: "#000000",
            borderRadius: 4,
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            color: "var(--bg-card)",
            fontSize: 12,
            lineHeight: "16.8px",
            fontWeight: 400,
            whiteSpace: "nowrap",
            zIndex: 70,
            pointerEvents: "none",
          }}
        >
          跳转到文件夹
        </div>
      )}
    </div>
  );
}
