import { useEffect } from "react";

interface Props {
  open: boolean;
  title: string;
  description: string;
  onCancel: () => void;
  onConfirm: () => void;
}

/** 删除确认弹窗（Figma 597-42047） */
export default function DeleteConfirmModal({
  open,
  title,
  description,
  onCancel,
  onConfirm,
}: Props) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{
        background: "rgba(0, 0, 0, 0.12)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
      }}
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-confirm-title"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 420,
          boxSizing: "border-box",
          background: "var(--bg-card)",
          border: "1px solid #e2e2e2",
          borderRadius: 13,
          padding: 25,
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", gap: 4 }}>
          <span
            style={{
              width: 24,
              height: 24,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <circle cx="10" cy="10" r="8.5" fill="#f5b84e" />
              <path
                d="M10 5.4v5.1"
                stroke="var(--bg-card)"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <circle cx="10" cy="13.9" r="1" fill="var(--bg-card)" />
            </svg>
          </span>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 8,
              minWidth: 0,
            }}
          >
            <span
              id="delete-confirm-title"
              style={{
                fontSize: 16,
                fontWeight: 700,
                lineHeight: "24px",
                color: "#111111",
              }}
            >
              {title}
            </span>
            <span
              style={{
                fontSize: 14,
                fontWeight: 400,
                lineHeight: "24px",
                color: "#111111",
              }}
            >
              {description}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}>
          <button
            type="button"
            onClick={onCancel}
            style={{
              width: 58,
              height: 32,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "var(--bg-card)",
              border: "1px solid #e2e8f0",
              borderRadius: 8,
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 500,
              lineHeight: "15.6px",
              color: "var(--text-secondary-2)",
            }}
          >
            取消
          </button>
          <button
            type="button"
            onClick={onConfirm}
            style={{
              width: 58,
              height: 32,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "var(--primary)",
              border: "none",
              borderRadius: 8,
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 500,
              lineHeight: "15.6px",
              color: "var(--bg-card)",
            }}
          >
            删除
          </button>
        </div>
      </div>
    </div>
  );
}
