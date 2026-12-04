import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import Composer from "../../../../components/Composer";
import { MarkdownText } from "../../../../components/MessageList";
import { streamChat } from "../../../../lib/streamChat";
import AskBox from "../../components/AskBox";
import qaLogo from "../../assets/qa-logo.png";
import qaBell from "../../assets/qa-bell.png";

type ChatMessage = {
  id?: string;
  role: "user" | "assistant";
  content: string;
  createdAt: number;
};

type Conversation = {
  id: string;
  title?: string;
  kb?: boolean;
  messages: ChatMessage[];
};

type Props = {
  activeId: string | null;
  conversations: Conversation[];
  onCreateConversation: (conversation: {
    id: string;
    title: string;
    kb: true;
    messages: ChatMessage[];
    createdAt: number;
    updatedAt: number;
  }) => void;
  onUpdateConversation: (id: string, updater: (item: any) => any) => void;
};

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export default function ChatPage({
  activeId,
  conversations,
  onCreateConversation,
  onUpdateConversation,
}: Props) {
  const location = useLocation();
  const navigate = useNavigate();
  const initialText = (location.state as { text?: string } | null)?.text ?? "";
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const startedRef = useRef(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const conversation =
    conversations.find((item) => item.id === activeId && item.kb) ?? null;
  const messages = (conversation?.messages ?? []).filter(
    (message) => message.role === "user" || message.content,
  );
  const lastContent = messages[messages.length - 1]?.content.length ?? 0;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, lastContent, pending]);

  async function send(rawText: string, forceNew = false) {
    const text = rawText.trim();
    if (!text || pending) return;

    setError("");
    const now = Date.now();
    const userMessage: ChatMessage = {
      id: createId("user"),
      role: "user",
      content: text,
      createdAt: now,
    };
    const assistantId = createId("assistant");
    const assistantMessage: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      createdAt: now,
    };

    let targetId = forceNew ? null : conversation?.id ?? null;
    let requestMessages: ChatMessage[];

    if (targetId) {
      requestMessages = [...messages, userMessage];
      onUpdateConversation(targetId, (item: any) => ({
        ...item,
        messages: [...item.messages, userMessage, assistantMessage],
      }));
    } else {
      targetId = createId("kb");
      requestMessages = [userMessage];
      onCreateConversation({
        id: targetId,
        title: text.replace(/\s+/g, " ").slice(0, 22) || "新对话",
        kb: true,
        messages: [userMessage, assistantMessage],
        createdAt: now,
        updatedAt: now,
      });
    }

    setPending(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await streamChat({
        messages: requestMessages,
        signal: controller.signal,
        onDelta: (_delta, full) => {
          onUpdateConversation(targetId, (item: any) => ({
            ...item,
            messages: item.messages.map((message: ChatMessage) =>
              message.id === assistantId
                ? { ...message, content: full }
                : message,
            ),
          }));
        },
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      // 尚未收到任何内容时移除空气泡
      onUpdateConversation(targetId, (item: any) => {
        const target = item.messages.find(
          (message: ChatMessage) => message.id === assistantId,
        );
        if (target && !target.content) {
          return {
            ...item,
            messages: item.messages.filter(
              (message: ChatMessage) => message.id !== assistantId,
            ),
          };
        }
        return item;
      });
      setError(
        err instanceof TypeError
          ? "无法连接到后端服务（http://localhost:3001），请确认后端已启动。"
          : err instanceof Error
            ? err.message
            : "请求失败，请稍后重试。",
      );
    } finally {
      abortRef.current = null;
      setPending(false);
    }
  }

  function stop() {
    abortRef.current?.abort();
  }

  useEffect(() => {
    if (!initialText || startedRef.current) return;
    startedRef.current = true;
    send(initialText, true);
    navigate("/knowledge/chat", { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (messages.length === 0) {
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
            <AskBox
              boxShadow="0 4px 24px -12px rgba(0, 0, 0, 0.12)"
              onSend={send}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="kb-chat">
      <header className="topbar kb-chat-topbar">
        <span className="topbar-title" title={conversation?.title || "智能管家"}>
          {conversation?.title || "智能管家"}
        </span>
        <div className="topbar-spacer" />
        <div className="topbar-actions">
          <img src={qaBell} alt="通知" width={20} height={20} />
        </div>
      </header>

      <div className="kb-chat-scroll">
        <div className="kb-chat-body">
          {messages.map((message, index) =>
            message.role === "user" ? (
              <div className="kb-chat-user" key={message.id ?? index}>
                {message.content}
              </div>
            ) : (
              <div className="kb-chat-answer" key={message.id ?? index}>
                {message.content ? (
                  <>
                    <div className="kb-chat-thinking">
                      <span>思考过程</span>
                      <ChevronDown size={16} strokeWidth={1.5} />
                    </div>
                    <div className="kb-chat-divider" />
                    <MarkdownText text={message.content} />
                  </>
                ) : (
                  <div className="kb-chat-typing" aria-label="AI 正在生成回复">
                    <span className="dot" />
                    <span className="dot" />
                    <span className="dot" />
                  </div>
                )}
              </div>
            ),
          )}

          {error && <div className="kb-chat-error">{error}</div>}

          <div ref={bottomRef} />
        </div>
      </div>

      <div className="kb-chat-dock">
        <Composer
          variant="welcome"
          placeholder="有问题尽管问"
          onSend={send}
          onStop={stop}
          pending={pending}
          knowledgeLabel="全部知识库"
          showAttach={false}
        />
      </div>
    </div>
  );
}
