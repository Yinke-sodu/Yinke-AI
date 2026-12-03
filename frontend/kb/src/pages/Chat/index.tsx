import AskBox from "../../components/AskBox";
import qaLogo from "../../assets/qa-logo.png";
import qaBell from "../../assets/qa-bell.png";

export default function ChatPage() {
  return (
    <div
      className="relative w-full"
      style={{ height: "100vh", background: "var(--bg-card)" }}
    >
      <img
        src={qaBell}
        alt="通知"
        width={20}
        height={20}
        style={{ position: "absolute", top: 24, right: 24 }}
      />

      <div style={{ width: 860, margin: "0 auto", paddingTop: 394 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <img src={qaLogo} alt="" width={56} height={56} />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 2,
            }}
          >
            <span
              style={{
                fontSize: 12,
                lineHeight: "18px",
                fontWeight: 400,
                color: "#737d90",
              }}
            >
              你好, 我是GEAK AI
            </span>
            <span
              style={{
                fontSize: 22,
                lineHeight: "33px",
                fontWeight: 700,
                color: "var(--text-primary-2)",
              }}
            >
              我能帮你做什么
            </span>
          </div>
        </div>

        <div style={{ marginTop: 24 }}>
          <AskBox boxShadow="0 4px 24px -12px rgba(0, 0, 0, 0.12)" />
        </div>
      </div>
    </div>
  );
}
