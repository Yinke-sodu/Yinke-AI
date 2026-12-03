import { NavLink } from "react-router-dom";
import { ChevronRight, Plus, Settings } from "lucide-react";
import kbIcon from "../../assets/kb-icon.png";
import kbMenuIcon from "../../assets/kb-menu-icon.png";
import chatMenuIcon from "../../assets/chat-menu-icon.png";
import projectIcon from "../../assets/project-icon.png";

interface Props {
  activeKey: string;
  modelActive?: boolean;
}

const projects: string[] = [];

export default function Sidebar({ activeKey, modelActive }: Props) {
  return (
    <aside
      style={{
        width: 260,
        flexShrink: 0,
        height: "100vh",
        position: "sticky",
        top: 0,
        background: "var(--bg-page)",
        borderRight: "1px solid #E2E8F0",
        paddingTop: 24,
        paddingRight: 12,
        paddingBottom: 16,
        paddingLeft: 12,
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* brand-header */}
      <div style={{ height: 32, display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <img src={kbIcon} alt="" width={32} height={32} />
          <span
            style={{
              fontSize: 16,
              fontWeight: 600,
              color: "var(--text-title)",
              lineHeight: "22.4px",
              whiteSpace: "nowrap",
            }}
          >
            本地知识库
          </span>
        </div>
        <span
          style={{
            fontSize: 11,
            fontWeight: 400,
            color: "var(--text-version)",
            lineHeight: "15.4px",
            whiteSpace: "nowrap",
          }}
        >
          v1.0.88
        </span>
      </div>

      {/* Frame 87 */}
      <div
        style={{
          marginTop: 32,
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        {/* menu-section */}
        <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
          <NavLink to="/chat" style={{ display: "block" }}>
            <div style={itemStyle(activeKey === "qa")}>
              <ChatIcon />
              <span style={itemTextStyle}>知识问答</span>
            </div>
          </NavLink>

          <NavLink to="/overview" style={{ display: "block" }}>
            <div style={itemStyle(activeKey === "knowledge")}>
              <img src={kbMenuIcon} alt="" width={18} height={18} />
              <span style={itemTextStyle}>知识库</span>
              <span
                style={{
                  marginLeft: "auto",
                  width: 18,
                  height: 18,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Plus size={18} strokeWidth={1.5} color="var(--text-tertiary)" />
              </span>
            </div>
          </NavLink>
        </div>

        {/* Frame 41 项目区 */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              height: 40,
              paddingLeft: 9,
              display: "flex",
              alignItems: "center",
            }}
          >
            <span
              style={{
                fontSize: 12,
                fontWeight: 400,
                color: "var(--text-tertiary)",
                lineHeight: "17.4px",
              }}
            >
              项目
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
            {projects.map((name, index) => (
              <div
                key={index}
                style={{
                  height: 40,
                  borderRadius: 8,
                  paddingLeft: 9,
                  paddingRight: 4,
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 4, flex: 1, minWidth: 0 }}>
                  <img src={projectIcon} alt="" width={20} height={20} />
                  <span
                    style={{
                      width: 167,
                      fontSize: 14,
                      fontWeight: 400,
                      color: "var(--text-secondary-2)",
                      lineHeight: "20.3px",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {name}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ flex: 1, minHeight: 16 }} />

      {/* 关于区域 */}
      <div style={{ paddingTop: 10 }}>
        <NavLink to="/model" style={{ display: "block" }}>
          <div
            style={{
              height: 40,
              paddingLeft: 9,
              paddingRight: 9,
              display: "flex",
              alignItems: "center",
              gap: 10,
              cursor: "pointer",
            }}
          >
            <Settings size={16} strokeWidth={1.6} color="#919191" />
            <span
              style={{
                fontSize: 14,
                fontWeight: 400,
                color: modelActive ? "var(--primary)" : "#919191",
                lineHeight: "20.3px",
              }}
            >
              模型设置
            </span>
            <span
              style={{
                marginLeft: "auto",
                width: 15,
                height: 15,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ChevronRight size={15} strokeWidth={1.5} color="#262626" />
            </span>
          </div>
        </NavLink>
      </div>
    </aside>
  );
}

function itemStyle(active: boolean): React.CSSProperties {
  return {
    height: 40,
    background: active ? "var(--bg-card)" : "transparent",
    borderRadius: 8,
    padding: "10px 14px",
    display: "flex",
    alignItems: "center",
    gap: 12,
    cursor: "pointer",
    transition: "background 0.15s",
  };
}

const itemTextStyle: React.CSSProperties = {
  fontSize: 14,
  fontWeight: 500,
  color: "var(--text-primary-2)",
  lineHeight: "19.6px",
};

function ChatIcon() {
  return <img src={chatMenuIcon} alt="" width={18} height={18} />;
}
