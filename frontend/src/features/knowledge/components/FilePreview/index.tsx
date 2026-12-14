import { useEffect, useState } from "react";
import { Folder, Maximize2, Minimize2, X } from "lucide-react";

export interface PreviewFile {
  name: string;
  text: string;
  /** 图片文件的 dataURL */
  preview?: string;
}

export default function FilePreviewDrawer({
  file,
  onClose,
}: {
  file: PreviewFile | null;
  onClose: () => void;
}) {
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    if (!file) setFullscreen(false);
  }, [file]);

  if (!file) return null;

  const hasContent = file.text.trim().length > 0;

  return (
    <div
      data-preview-drawer=""
      style={{
        position: "absolute",
        top: 0,
        right: 0,
        bottom: 0,
        left: fullscreen ? 0 : "auto",
        width: fullscreen ? "auto" : 507,
        background: "var(--bg-card)",
        boxShadow: fullscreen
          ? "none"
          : "inset 1px 0 0 #e6e6eb, -8px 0 44px -20px rgba(0, 0, 0, 0.02)",
        zIndex: 30,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <DrawerHeader
        name={file.name}
        fullscreen={fullscreen}
        onToggle={() => setFullscreen((prev) => !prev)}
        onClose={onClose}
      />

      <div
        style={{
          margin: fullscreen ? "20px 32px 0" : "16px 32px 0",
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
        }}
      >
        {file.preview ? (
          <img
            src={file.preview}
            alt={file.name}
            style={{
              display: "block",
              width: "100%",
              borderRadius: 8,
              border: "1px solid #f4f4f7",
            }}
          />
        ) : (
          <>
            <div
              style={{
                fontSize: 13,
                fontWeight: 500,
                lineHeight: "18.2px",
                color: "#1e293b",
              }}
            >
              摘要
            </div>
            <div
              style={{
                marginTop: 12,
                fontSize: 14,
                lineHeight: "22px",
                fontWeight: 400,
                color: "#1e293b",
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
              }}
            >
              {hasContent ? file.text : "暂无可预览的文本内容"}
            </div>
          </>
        )}
      </div>

      {!file.preview && <DrawerFooter fullscreen={fullscreen} />}
    </div>
  );
}

const iconButtonStyle = {
  width: 28,
  height: 28,
  padding: 0,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "var(--bg-card)",
  border: "none",
  borderRadius: 6,
  cursor: "pointer",
  flexShrink: 0,
} as const;

function DrawerHeader({
  name,
  fullscreen,
  onToggle,
  onClose,
}: {
  name: string;
  fullscreen: boolean;
  onToggle: () => void;
  onClose: () => void;
}) {
  return (
    <div
      style={{
        margin: "32px 32px 0",
        height: 44,
        paddingBottom: fullscreen ? 0 : 16,
        borderBottom: "1px solid #f4f4f7",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
      }}
    >
      <span
        style={{
          fontSize: 16,
          fontWeight: 500,
          lineHeight: "22.4px",
          color: "#1e293b",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        知识切片 · {name}
      </span>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <button
          type="button"
          aria-label={fullscreen ? "退出全屏" : "全屏"}
          onClick={onToggle}
          style={iconButtonStyle}
        >
          {fullscreen ? (
            <Minimize2 size={14} strokeWidth={1.6} color="var(--text-primary-2)" />
          ) : (
            <Maximize2 size={14} strokeWidth={1.6} color="var(--text-primary-2)" />
          )}
        </button>
        <button
          type="button"
          aria-label="关闭预览"
          onClick={onClose}
          style={iconButtonStyle}
        >
          <X size={14} strokeWidth={1.6} color="var(--text-primary-2)" />
        </button>
      </div>
    </div>
  );
}

function DrawerFooter({ fullscreen }: { fullscreen: boolean }) {
  const buttonStyle = fullscreen
    ? {
        height: 34,
        padding: "8px 16px",
        display: "flex",
        alignItems: "center",
        gap: 6,
        background: "var(--bg-card)",
        border: "1px solid #f4f4f7",
        borderRadius: 8,
        cursor: "pointer",
        fontSize: 13,
        fontWeight: 500,
        lineHeight: "18px",
        color: "var(--text-title)",
      }
    : {
        height: 33,
        padding: "8px 16px",
        display: "flex",
        alignItems: "center",
        gap: 6,
        background: "var(--primary)",
        border: "none",
        borderRadius: 8,
        cursor: "pointer",
        fontSize: 14,
        fontWeight: 500,
        lineHeight: "16.8px",
        color: "var(--bg-card)",
      };

  return (
    <div
      style={{
        margin: "0 32px",
        padding: fullscreen ? "16px 0 32px" : "16px 0 18px",
        borderTop: fullscreen ? "none" : "1px solid #f4f4f7",
        display: "flex",
        justifyContent: "flex-end",
        gap: 12,
      }}
    >
      <button type="button" style={buttonStyle}>
        <Folder
          size={14}
          strokeWidth={fullscreen ? 1.67 : 2}
          color={fullscreen ? "var(--text-primary-2)" : "var(--bg-card)"}
        />
        {fullscreen ? "打开所在 NAS 目录" : "打开所在目录"}
      </button>
    </div>
  );
}
