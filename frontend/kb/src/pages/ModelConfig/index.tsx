import { useState } from "react";
import { RefreshCw, ChevronRight, Info } from "lucide-react";

// 精确还原 Figma node 2544:13281
export default function ModelConfigPage() {
  // main-content 1180x965 bg=#FFFFFF padding 32
  // Frame 1940699244 1116x890 VERTICAL
  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-card)" }}>
      <div
        style={{
          padding: 32,
          width: 1180,
          margin: "0 auto",
        }}
      >
        <div style={{ width: 1116, display: "flex", flexDirection: "column", gap: 12 }}>
          {/* ============ header-bar 1116x58 HORIZONTAL ============ */}
          <div
            style={{
              height: 58,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            {/* title-block 260x58 */}
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <span style={{
                fontFamily: '"PingFang SC", system-ui',
                fontSize: 24, fontWeight: 600, color: "var(--text-title-2)", lineHeight: "33.6px",
              }}>
                模型配置
              </span>
              <span style={{
                fontFamily: '"PingFang SC", system-ui',
                fontSize: 14, fontWeight: 400, color: "#5C5C61", lineHeight: "19.6px",
              }}>
                管理基础 AI 算力、检索与多模态解析模型
              </span>
            </div>

            {/* header-actions 128x25 */}
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <span style={{
                fontFamily: '"PingFang SC", system-ui',
                fontSize: 12, fontWeight: 400, color: "#5C5C61", lineHeight: "16.8px",
              }}>
                算力中心:
              </span>
              {/* status-badge 64x25 bg=#34BEA1 r6 padding 4,8,4,8 */}
              <div style={{
                background: "rgba(52,190,161,0.11)",
                borderRadius: 6,
                paddingTop: 4, paddingRight: 8, paddingBottom: 4, paddingLeft: 8,
                display: "flex", alignItems: "center", gap: 6, height: 25,
              }}>
                <span style={{
                  width: 6, height: 6, borderRadius: "50%", background: "#35C26B", display: "inline-block",
                }} />
                <span style={{
                  fontFamily: '"PingFang SC", system-ui',
                  fontSize: 12, fontWeight: 600, color: "#35C26B", lineHeight: "16.8px",
                }}>
                  已连接
                </span>
              </div>
            </div>
          </div>

          {/* ============ card1: 算力中心 - 模型服务 (1116x76) bg=#F4F4F7 r12 padding 24 ============ */}
          <div style={{
            height: 76, background: "var(--bg-page)", borderRadius: 12, padding: 24,
            display: "flex", alignItems: "center", justifyContent: "space-between",
          }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={{
                fontFamily: '"PingFang SC", system-ui',
                fontSize: 16, fontWeight: 600, color: "var(--text-title-2)", lineHeight: "22.4px",
              }}>
                算力中心 - 模型服务
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 12, color: "#5C5C61", lineHeight: "16.8px" }}>
                  已连通 9 个可用大模型
                </span>
                <span style={{ width: 4, height: 4, borderRadius: "50%", background: "var(--text-tertiary)" }} />
                <span style={{ fontSize: 12, color: "var(--text-tertiary)", lineHeight: "16.8px" }}>
                  http://127.0.0.1:9099/v1
                </span>
              </div>
            </div>
            {/* btn-reconnect 110x36 bg=#FFFFFF r4 padding 8,16,8,16 */}
            <button style={{
              height: 36, background: "var(--bg-card)", borderRadius: 4, padding: "8px 16px",
              display: "flex", alignItems: "center", gap: 8, border: "none", cursor: "pointer",
              fontFamily: '"PingFang SC", system-ui', fontSize: 14, fontWeight: 500, color: "var(--text-title-2)", lineHeight: "19.6px",
            }}>
              <RefreshCw size={14} strokeWidth={1.5} />
              重新连接
            </button>
          </div>

          {/* ============ card2: 向量化支持 (1116x76) bg=#F4F4F7 r12 padding 24 ============ */}
          <div style={{
            height: 76, background: "var(--bg-page)", borderRadius: 12, padding: 24,
            display: "flex", alignItems: "center", justifyContent: "space-between",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <span style={{
                fontFamily: '"PingFang SC", system-ui',
                fontSize: 16, fontWeight: 600, color: "var(--text-title-2)", lineHeight: "22.4px",
              }}>
                向量化支持
              </span>
              {/* 7 个 tab pills 32px 高, 间距 ~9px */}
              <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                {["文档","音频","视频","文本","图片"].map((label) => (
                  <FileTypeTab key={label} label={label} enabled />
                ))}
                <FileTypeTab label="表格" enabled={false} />
                <FileTypeTab label="代码配置" enabled={false} wide />
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 14, fontWeight: 500, color: "var(--text-title-2)", lineHeight: "19.6px" }}>
                5/7类型可用
              </span>
              <div style={{
                width: 24, height: 24, borderRadius: "50%", background: "#CFCED5",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <Info size={12} color="var(--bg-card)" />
              </div>
            </div>
          </div>

          {/* ============ 大容器1: 模型配置 (1116x336) bg=#F4F4F7 r12 ============ */}
          <div style={{
            background: "var(--bg-page)", borderRadius: 12, display: "flex", flexDirection: "column",
          }}>
            {/* header 1116x56 padding 24 */}
            <div style={{ height: 56, padding: "24px", display: "flex", alignItems: "center" }}>
              <span style={{
                fontFamily: '"PingFang SC", system-ui',
                fontSize: 18, fontWeight: 600, color: "var(--text-title-2)", lineHeight: "25.2px",
              }}>
                模型配置
              </span>
            </div>

            {/* 5 行模型 */}
            <div style={{ display: "flex", flexDirection: "column", padding: 0 }}>
              {modelRows.map((row, idx) => (
                <ModelRow key={row.name} row={row} isLast={idx === modelRows.length - 1} />
              ))}
            </div>
          </div>

          {/* ============ 大容器2: 高级设置 (1116x264) bg=#F4F4F7 r12 ============ */}
          <div style={{
            background: "var(--bg-page)", borderRadius: 12, display: "flex", flexDirection: "column",
          }}>
            {/* header 1116x56 */}
            <div style={{ height: 56, padding: "24px", display: "flex", alignItems: "center" }}>
              <span style={{
                fontFamily: '"PingFang SC", system-ui',
                fontSize: 18, fontWeight: 600, color: "var(--text-title-2)", lineHeight: "25.2px",
              }}>
                高级设置
              </span>
            </div>

            {/* Dialog3-EditForm 1116x208 r16 padding 20,24 */}
            <div style={{ borderRadius: 16, padding: "20px 24px", display: "flex", flexDirection: "column", gap: 24 }}>
              {/* FormRow 1: 添加系统相册 */}
              <FormRow
                title="添加系统相册到知识库"
                desc="添加后，系统将自动创建「系统相册」知识库并持续同步，让AI在回答时能直接参考您相册中的图片、视频等内容。"
                note={
                  <>
                    注：如需调整相册目录，请前往
                    <span style={{ color: "var(--primary)", fontWeight: 500, margin: "0 2px" }}>相册管理</span>
                    页面。
                  </>
                }
              />

              {/* 分割线 1051x0 */}
              <div style={{ borderTop: "1px solid #F4F4F7", height: 0 }} />

              {/* FormRow 2: 文档摘要 */}
              <FormRow
                title="文档摘要"
                desc="可提升知识库检索与问答的准确性，但资源消耗较高。建议在高配环境下开启。"
                descSize={13}
                noNote
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ================ 数据 ================
const modelRows = [
  {
    name: "文本生成",
    required: true,
    desc: "用于知识库问答、文档摘要（检索「文档蔺介」）与内容理解。",
    modelName: "gemma:4b- local",
    enabled: true,
  },
  {
    name: "文本嵌入",
    required: true,
    desc: "将文档内容转化为向量，是知识库语义检索的基础。",
    modelName: "gemma:4b- local",
    enabled: true,
  },
  {
    name: "图像理解",
    required: false,
    desc: "识别并理解图片内容，用于视频和图片文档的向量化。",
    modelName: "gemma:4b- local",
    enabled: true,
  },
  {
    name: "视频理解",
    required: false,
    desc: "解析视频内容，提取关键帧和场景信息进行向量化。",
    modelName: "gemma:4b- local",
    enabled: true,
  },
  {
    name: "语音识别",
    required: false,
    desc: "将音频文件转换为文本后向量化。",
    modelName: "gemma:4b- local",
    enabled: true,
  },
];

// ================ 组件 ================
function FileTypeTab({ label, enabled, wide }: { label: string; enabled: boolean; wide?: boolean }) {
  const w = wide ? 103 : 52;
  if (enabled) {
    return (
      <div style={{
        width: w, height: 32, background: "var(--bg-card)", borderRadius: 4,
        paddingTop: 10, paddingRight: 12, paddingBottom: 10, paddingLeft: 12,
        fontFamily: '"PingFang SC", system-ui', fontSize: 14, fontWeight: 500,
        color: label === "文档" ? "var(--text-primary-2)" : "var(--text-title-2)", lineHeight: "19.6px",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        {label}
      </div>
    );
  }
  return (
    <div style={{
      width: w, height: 32, background: "#FEEFEF", border: "1px solid #F25C5C", borderRadius: 4,
      paddingTop: 10, paddingRight: 12, paddingBottom: 10, paddingLeft: 12,
      fontFamily: '"PingFang SC", system-ui', fontSize: 14, fontWeight: 500,
      color: "#F25C5C", lineHeight: "19.6px",
      display: "flex", alignItems: "center", justifyContent: "center", gap: 4,
    }}>
      <span style={{ width: 14, height: 14, borderRadius: "50%", background: "#F25C5C", opacity: 0.4 }} />
      {label}
    </div>
  );
}

function ModelRow({ row, isLast }: { row: typeof modelRows[number]; isLast: boolean }) {
  return (
    <div style={{
      height: 56, background: "#FEFEFE", borderRadius: 12, padding: "12px 24px",
      display: "flex", alignItems: "center", gap: 0,
      margin: "0 16px", marginBottom: isLast ? 12 : 8,
    }}>
      {/* 左侧 name+required+desc */}
      <div style={{ width: 724, display: "flex", alignItems: "center", gap: 8 }}>
        {/* 名称 + 可选必选徽章 */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, width: 144 }}>
          <span style={{
            fontFamily: '"PingFang SC", system-ui',
            fontSize: 16, fontWeight: 500, color: "var(--text-title-2)", lineHeight: "22px",
          }}>
            {row.name}
          </span>
          {row.required && (
            <span style={{
              height: 22, borderRadius: 4, border: "0.79px solid #FFFFFF",
              padding: "3px 6px",
              fontFamily: '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", system-ui',
              fontSize: 11, fontWeight: 500, color: "var(--bg-card)", lineHeight: "15.7px",
              background: "transparent",
              display: "inline-flex", alignItems: "center", justifyContent: "center",
            }}>
              必选
            </span>
          )}
        </div>
        {/* 描述 */}
        <span style={{
          fontFamily: '"PingFang SC", system-ui',
          fontSize: 16, fontWeight: 400, color: "var(--text-tertiary)", lineHeight: "22px",
          flex: 1,
        }}>
          {row.desc}
        </span>
      </div>

      {/* 右侧 313px: 选择框 + Toggle */}
      <div style={{ width: 313, display: "flex", alignItems: "center", gap: 12, marginLeft: "auto" }}>
        {/* bg=#FEFEFE r8 padding 10,12,10,12 261px 宽 */}
        <div style={{
          height: 36, background: "#FEFEFE", borderRadius: 8,
          paddingTop: 10, paddingRight: 12, paddingBottom: 10, paddingLeft: 12,
          width: 261,
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <span style={{
            fontFamily: '"PingFang SC", system-ui',
            fontSize: 14, fontWeight: 400, color: "var(--text-primary-2)", lineHeight: "20px",
          }}>
            {row.modelName}
          </span>
          <ChevronRight size={12} strokeWidth={1.5} color="#999" />
        </div>
        {/* Toggle 40x24 pill r=52.8 bg=#4F46E5 */}
        <div style={{
          width: 40, height: 24, borderRadius: 999,
          background: row.enabled ? "var(--primary)" : "var(--border-default)",
          position: "relative", transition: "background 0.2s", flexShrink: 0,
        }}>
          <div style={{
            width: 20, height: 20, borderRadius: "50%", background: "var(--bg-card)",
            position: "absolute", top: 2, left: row.enabled ? 18 : 2,
            transition: "left 0.2s",
            boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
          }} />
        </div>
      </div>
    </div>
  );
}

function FormRow({
  title, desc, note, descSize, noNote,
}: {
  title: string;
  desc: string;
  note?: React.ReactNode;
  descSize?: number;
  noNote?: boolean;
}) {
  const [on, setOn] = useState(true);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {/* title + toggle */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{
          fontFamily: '"PingFang SC", system-ui',
          fontSize: 18, fontWeight: 600, color: "var(--text-title)", lineHeight: "25.2px",
        }}>
          {title}
        </span>
        <div style={{
          width: 40, height: 24, borderRadius: 999,
          background: on ? "var(--primary)" : "var(--border-default)", position: "relative", flexShrink: 0,
          cursor: "pointer",
        }} onClick={() => setOn((v) => !v)}>
          <div style={{
            width: 20, height: 20, borderRadius: "50%", background: "var(--bg-card)",
            position: "absolute", top: 2, left: on ? 18 : 2,
            boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
          }} />
        </div>
      </div>
      {/* desc */}
      <span style={{
        fontFamily: '"PingFang SC", system-ui',
        fontSize: descSize || 14, fontWeight: 400, color: "var(--text-tertiary)",
        lineHeight: noNote ? "18.2px" : "22px",
      }}>
        {desc}
      </span>
      {/* note */}
      {!noNote && note && (
        <span style={{
          fontFamily: '"PingFang SC", system-ui',
          fontSize: 13, fontWeight: 400, color: "var(--text-tertiary)", lineHeight: "18.2px",
        }}>
          {note}
        </span>
      )}
    </div>
  );
}
