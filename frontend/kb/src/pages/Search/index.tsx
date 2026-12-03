import { useState, useRef, useEffect } from "react";
import {
  ArrowLeft,
  Database,
  Send,
  Search,
  Lightbulb,
  FileText,
  Sparkles,
  Copy,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react";
import { mockSearchResults } from "../../data/mock";
import type { SearchResult } from "../../types";

type MessageType = "empty" | "user" | "ai" | "ai-summary";

interface ChatMsg {
  id: string;
  type: MessageType;
  content: string;
  summary?: string;
  results?: SearchResult[];
}

export default function SearchPage() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg: ChatMsg = {
      id: `u-${Date.now()}`,
      type: "user",
      content: input,
    };
    const aiMsg: ChatMsg = {
      id: `a-${Date.now()}`,
      type: "ai-summary",
      content: input,
      summary:
        "根据您的查询，系统从知识库中检索到了以下相关结果。AI 已为您整理出核心要点：\n\n1. 高性能计算集群运维手册提供了全面的 HPC 运维流程\n2. 发现 2 份简历包含相关技术经验\n3. Slurm 和 CUDA 相关技术文档已索引\n\n建议优先查看排名靠前的结果以获取最相关的信息。",
      results: mockSearchResults,
    };
    setMessages((prev) => [...prev, userMsg, aiMsg]);
    setInput("");
  };

  return (
    <div className="min-h-screen bg-bg-page flex flex-col">
      <div className="max-w-[1100px] mx-auto w-full flex-1 flex flex-col py-8 px-8">
        {/* Header */}
        <div className="flex items-center justify-between h-9 mb-6">
          <div>
            <h1 className="text-[22px] font-bold text-text-primary-2">
              知识库检索
            </h1>
            {messages.length === 0 && (
              <p className="text-[13px] text-text-secondary mt-1">
                秒级定位校内核心教学及开发规范文档
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button className="btn btn-secondary h-9 w-9 p-0">
              <ArrowLeft size={16} />
            </button>
            <button className="btn btn-secondary h-9">
              <Database size={14} />
              <span>选择知识库</span>
            </button>
          </div>
        </div>

        {/* Chat / Results Area */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto flex flex-col gap-4 pr-1"
        >
          {messages.length === 0 ? (
            <EmptyState />
          ) : (
            messages.map((msg) =>
              msg.type === "user" ? (
                <UserBubble key={msg.id} text={msg.content} />
              ) : (
                <AiResponse
                  key={msg.id}
                  summary={msg.summary}
                  results={msg.results}
                  query={msg.content}
                />
              )
            )
          )}
        </div>

        {/* Floating Search Input */}
        <div className="mt-6 bg-white rounded-search border border-border-default shadow-modal p-4">
          <div className="flex items-start gap-3">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="输入关键词、文件路径、或通过大模型检索相关问题（如: '查找关于高性能计算的相关简历'）..."
              className="flex-1 resize-none outline-none text-[14px] text-text-title placeholder:text-[#5D5C61] leading-6 min-h-[40px] max-h-[200px]"
              rows={2}
            />
          </div>
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-border-light">
            <div className="flex items-center gap-3">
              <button className="inline-flex items-center gap-1.5 text-[12px] text-text-tertiary hover:text-text-primary">
                <Lightbulb size={13} />
                <span>语义搜索</span>
              </button>
              <button className="inline-flex items-center gap-1.5 text-[12px] text-text-tertiary hover:text-text-primary">
                <Search size={13} />
                <span>文件过滤</span>
              </button>
            </div>
            <div className="text-[12px] text-text-tertiary font-inter">
              支持多模态向量混合搜索 & 实时知识重构
            </div>
            <button
              onClick={handleSend}
              disabled={!input.trim()}
              className={`h-[30px] px-4 rounded-btn text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors ${
                input.trim()
                  ? "bg-primary text-white hover:opacity-90"
                  : "bg-gray-100 text-text-tertiary cursor-not-allowed"
              }`}
            >
              <Send size={13} />
              搜索
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function EmptyState() {
  const suggestions = [
    "查找关于高性能计算的相关简历",
    "项目文档中包含 CUDA 的技术方案",
    "最近更新的运维手册有哪些",
    "Slurm 调度系统配置指南",
  ];
  return (
    <div className="flex-1 flex flex-col items-center justify-center py-16">
      <div className="w-16 h-16 rounded-2xl bg-primary-bg flex items-center justify-center mb-4">
        <Sparkles size={28} className="text-primary" />
      </div>
      <h2 className="text-[18px] font-bold text-text-title mb-2">
        开始知识检索
      </h2>
      <p className="text-[14px] text-text-secondary mb-6 text-center max-w-md">
        输入问题、关键词或文件路径，AI 将从知识库中为您检索最相关的内容
      </p>
      <div className="flex flex-wrap justify-center gap-2 max-w-[600px]">
        {suggestions.map((s) => (
          <button
            key={s}
            className="px-3 h-8 rounded-full bg-white border border-border-default text-[13px] text-text-primary hover:bg-gray-50 hover:border-primary transition-colors"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

function UserBubble({ text }: { text: string }) {
  return (
    <div className="flex justify-end">
      <div className="max-w-[70%] bg-primary text-white rounded-btn px-4 py-2.5 text-[14px] leading-6">
        {text}
      </div>
    </div>
  );
}

function AiResponse({
  summary,
  results,
}: {
  summary?: string;
  results?: SearchResult[];
  query: string;
}) {
  return (
    <div className="flex gap-3">
      <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
        <Sparkles size={16} className="text-white" />
      </div>
      <div className="flex-1 max-w-[85%] flex flex-col gap-3">
        {/* AI 摘要 */}
        {summary && (
          <div className="bg-white rounded-card border border-border-light p-4">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles size={14} className="text-primary" />
              <span className="text-[13px] font-bold text-primary">AI 智能摘要</span>
            </div>
            <p className="text-[14px] text-text-primary leading-6 whitespace-pre-line">
              {summary}
            </p>
            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border-light">
              <button className="inline-flex items-center gap-1 text-[12px] text-text-tertiary hover:text-text-primary">
                <Copy size={12} /> 复制
              </button>
              <button className="inline-flex items-center gap-1 text-[12px] text-text-tertiary hover:text-success-badge">
                <ThumbsUp size={12} />
              </button>
              <button className="inline-flex items-center gap-1 text-[12px] text-text-tertiary hover:text-red-500">
                <ThumbsDown size={12} />
              </button>
            </div>
          </div>
        )}

        {/* 搜索结果列表 */}
        {results && results.length > 0 && (
          <div className="flex flex-col gap-2">
            <div className="text-[12px] text-text-tertiary px-1">
              找到 {results.length} 个相关结果
            </div>
            {results.map((r) => (
              <ResultItem key={r.id} result={r} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ResultItem({ result }: { result: SearchResult }) {
  return (
    <div className="bg-white rounded-btn border border-border-light p-4 hover:border-primary hover:shadow-sm transition-all cursor-pointer">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-lg bg-primary-bg flex items-center justify-center flex-shrink-0">
          <FileText size={18} className="text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="text-[14px] font-bold text-text-title truncate">
              {result.title}
            </h4>
            <span className="text-[10px] font-inter text-text-tertiary bg-gray-100 px-1.5 py-0.5 rounded">
              {result.fileType}
            </span>
            <span className="ml-auto text-[12px] font-inter text-primary">
              {(result.score * 100).toFixed(0)}%
            </span>
          </div>
          <div className="text-[12px] text-text-tertiary mt-0.5 font-inter">
            {result.path} · 更新于 {result.updatedAt}
          </div>
          <p className="text-[13px] text-text-secondary mt-2 leading-5 line-clamp-2">
            {result.snippet}
          </p>
        </div>
      </div>
    </div>
  );
}
