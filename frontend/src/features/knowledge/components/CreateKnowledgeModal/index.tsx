import { useEffect, useState } from "react";
import { X } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
  onCreate?: (name: string, description: string) => void;
  mode?: "create" | "edit";
  initialName?: string;
  initialDescription?: string;
}

export default function CreateKnowledgeModal({
  open,
  onClose,
  onCreate,
  mode = "create",
  initialName,
  initialDescription,
}: Props) {
  const isEdit = mode === "edit";
  const [nameFocused, setNameFocused] = useState(true);
  const [name, setName] = useState(initialName ?? (isEdit ? "" : "图库"));
  const [description, setDescription] = useState(initialDescription ?? "");

  useEffect(() => {
    if (!open) return;
    setName(initialName ?? (isEdit ? "" : "图库"));
    setDescription(initialDescription ?? "");
    setNameFocused(true);
  }, [open, initialName, initialDescription, isEdit]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{
        background: "rgba(0, 0, 0, 0.12)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
      }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-kb-title"
        style={{
          width: 640,
          background: "var(--bg-card)",
          borderRadius: 16,
          boxShadow:
            "inset 0 0 0 1px #e2e8f0, 0 12px 30px rgba(15, 23, 42, 0.078)",
          padding: 24,
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            height: 44,
            paddingBottom: 16,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <h2
            id="create-kb-title"
            style={{
              margin: 0,
              fontSize: 18,
              fontWeight: 600,
              lineHeight: "25.2px",
              color: "var(--text-title)",
            }}
          >
            {isEdit ? "编辑知识库" : "新建知识库"}
          </h2>
          <button
            type="button"
            aria-label="关闭"
            onClick={onClose}
            style={{
              width: 28,
              height: 28,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 0,
              background: "var(--bg-card)",
              border: "none",
              borderRadius: 6,
              cursor: "pointer",
            }}
          >
            <X size={14} strokeWidth={2} color="#000000" />
          </button>
        </div>

        {/* FormBody */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ height: 20, display: "flex", alignItems: "center", gap: 4 }}>
              <span
                style={{
                  fontSize: 14,
                  fontWeight: 500,
                  lineHeight: "19.6px",
                  color: "var(--text-primary)",
                }}
              >
                知识库名称
              </span>
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 400,
                  lineHeight: "18.2px",
                  color: "#ef4444",
                }}
              >
                *
              </span>
            </div>
            <div
              style={{
                height: 38,
                display: "flex",
                alignItems: "center",
                padding: "10px 14px",
                background: "var(--bg-card)",
                borderRadius: 8,
                boxShadow: nameFocused
                  ? "inset 0 0 0 1.5px #6366f1, inset 0 1px 2px rgba(99, 102, 241, 0.078)"
                  : "inset 0 0 0 1px #e2e8f0",
              }}
            >
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                onFocus={() => setNameFocused(true)}
                onBlur={() => setNameFocused(false)}
                autoFocus
                style={{
                  width: "100%",
                  padding: 0,
                  border: "none",
                  outline: "none",
                  background: "transparent",
                  fontSize: 13,
                  lineHeight: "18.2px",
                  fontWeight: 400,
                  color: "var(--text-title)",
                }}
              />
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <span
              style={{
                fontSize: 14,
                fontWeight: 500,
                lineHeight: "20px",
                color: "var(--text-primary)",
              }}
            >
              描述
            </span>
            <div
              style={{
                height: 100,
                padding: 14,
                background: "var(--bg-card)",
                borderRadius: 8,
                boxShadow: "inset 0 0 0 1px #e2e8f0",
              }}
            >
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="输入知识库的简要描述和用途..."
                className="placeholder:text-[#a4a3aa]"
                style={{
                  width: "100%",
                  height: "100%",
                  padding: 0,
                  border: "none",
                  outline: "none",
                  resize: "none",
                  background: "transparent",
                  fontSize: 14,
                  lineHeight: "20px",
                  fontWeight: 400,
                  color: "var(--text-title)",
                }}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            height: 52,
            paddingTop: 16,
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                height: 36,
                padding: "8px 16px",
                background: "var(--bg-card)",
                boxShadow: "inset 0 0 0 1px #e2e8f0",
                borderRadius: 8,
                cursor: "pointer",
                fontSize: 14,
                fontWeight: 500,
                lineHeight: "20px",
                color: "var(--text-title)",
              }}
            >
              取消
            </button>
            <button
              type="button"
              onClick={() =>
                onCreate && name.trim()
                  ? onCreate(name.trim(), description.trim())
                  : onClose()
              }
              style={{
                height: 36,
                padding: "8px 16px",
                background: "var(--primary)",
                border: "none",
                borderRadius: 8,
                cursor: "pointer",
                fontSize: 14,
                fontWeight: 500,
                lineHeight: "20px",
                color: "var(--bg-card)",
              }}
            >
              {isEdit ? "保存" : "立即创建"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
