import { ArrowUp, BookOpen, X } from "lucide-react";

export interface AskChip {
  name: string;
  icon?: string;
  onRemove?: () => void;
}

export default function AskBox({
  boxShadow = "none",
  label = "全部知识库",
  chips = [],
}: {
  boxShadow?: string;
  label?: string;
  chips?: AskChip[];
}) {
  return (
    <div
      style={{
        width: "100%",
        maxWidth: 860,
        height: chips.length > 0 ? 155 : 127,
        background: "var(--bg-card)",
        border: "1.2px solid #e6e6eb",
        borderRadius: 12,
        padding: "13px 12px 12px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        boxShadow,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {chips.length > 0 && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              overflow: "hidden",
              flexShrink: 0,
            }}
          >
            {chips.map((chip, i) => (
              <span
                key={`${chip.name}-${i}`}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "var(--bg-page)";
                  e.currentTarget.style.borderColor = "#e6e6eb";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "var(--bg-card)";
                  e.currentTarget.style.borderColor = "var(--bg-page)";
                }}
                style={{
                  height: 34,
                  padding: "8px 12px",
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                  flexShrink: 0,
                  background: "var(--bg-card)",
                  border: "1px solid #f4f4f7",
                  borderRadius: 8,
                }}
              >
                {chip.icon && (
                  <img
                    src={chip.icon}
                    alt=""
                    width={16}
                    height={16}
                    style={{ flexShrink: 0 }}
                  />
                )}
                <span
                  style={{
                    fontSize: 12,
                    lineHeight: "16px",
                    fontWeight: 400,
                    color: "var(--text-primary-2)",
                    maxWidth: 160,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {chip.name}
                </span>
                {chip.onRemove && (
                  <button
                    type="button"
                    aria-label={`移除 ${chip.name}`}
                    onClick={chip.onRemove}
                    style={{
                      width: 12,
                      height: 12,
                      padding: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "transparent",
                      border: "none",
                      cursor: "pointer",
                      flexShrink: 0,
                    }}
                  >
                    <X size={12} strokeWidth={1.6} color="var(--text-primary-2)" />
                  </button>
                )}
              </span>
            ))}
          </div>
        )}

        <input
          type="text"
          placeholder="有问题尽管问"
          className="placeholder:text-[#c3c3c3]"
          style={{
            width: "100%",
            border: "none",
            outline: "none",
            padding: 0,
            background: "transparent",
            fontSize: 16,
            lineHeight: "24px",
            fontWeight: 400,
            color: "var(--text-primary-2)",
          }}
        />
      </div>

      <div className="flex items-center justify-between">
        <button
          type="button"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 3,
            height: 28,
            padding: "6px 12px 6px 10px",
            background: "transparent",
            border: "0.5px solid #dadde6",
            borderRadius: 8,
            cursor: "pointer",
            color: "var(--text-primary-2)",
          }}
        >
          <BookOpen size={14} strokeWidth={2} />
          <span
            style={{
              fontSize: 12,
              lineHeight: "16px",
              fontWeight: 500,
              maxWidth: 160,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {label}
          </span>
        </button>

        <button
          type="button"
          aria-label="发送"
          style={{
            width: 28,
            height: 28,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "var(--text-version)",
            borderRadius: 8,
            border: "none",
            cursor: "pointer",
          }}
        >
          <ArrowUp size={14} strokeWidth={1.33} color="var(--bg-card)" />
        </button>
      </div>
    </div>
  );
}
