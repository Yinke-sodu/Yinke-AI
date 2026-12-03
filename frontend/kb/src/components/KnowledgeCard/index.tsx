import { FolderOpen, FileText, RefreshCw, Edit3, CheckCircle2 } from "lucide-react";
import type { KnowledgeBase } from "../../types";

interface Props {
  kb: KnowledgeBase;
  selected?: boolean;
  onToggleSelect?: () => void;
}

export default function KnowledgeCard({ kb, selected, onToggleSelect }: Props) {
  return (
    <div
      className={`card h-[251px] p-5 flex flex-col gap-3 transition-all cursor-pointer ${
        selected ? "ring-2 ring-[color:var(--primary-border)]" : "hover:shadow-md"
      }`}
      onClick={onToggleSelect}
    >
      {/* 头部：图标 + 标题 + 状态 */}
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-primary-bg flex items-center justify-center flex-shrink-0">
          <FolderOpen size={22} className="text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-[20px] font-bold text-text-title-2 truncate">
              {kb.name}
            </h3>
            {kb.isVectorized && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-success-badge text-white text-[11px] font-bold">
                <CheckCircle2 size={10} />
                已向量化
              </span>
            )}
          </div>
          {kb.description && (
            <p className="text-[12px] text-text-tertiary mt-1 line-clamp-1">
              {kb.description}
            </p>
          )}
        </div>
      </div>

      {/* 统计信息 */}
      <div className="flex items-center gap-4 text-[13px] text-text-secondary">
        <div className="flex items-center gap-1.5">
          <FolderOpen size={13} />
          <span>{kb.directoryCount} 个目录</span>
        </div>
        <div className="flex items-center gap-1.5">
          <FileText size={13} />
          <span>{kb.fileCount} 文件</span>
        </div>
      </div>

      {/* 分割线 */}
      <div className="h-px bg-border-light" />

      {/* 操作按钮 */}
      <div className="flex items-center gap-2 mt-auto">
        <button className="inline-flex items-center gap-1.5 h-8 px-3 rounded-btn text-[13px] text-text-secondary hover:bg-gray-100 transition-colors">
          <RefreshCw size={13} />
          <span>重新索引</span>
        </button>
        <button className="inline-flex items-center gap-1.5 h-8 px-3 rounded-btn text-[13px] text-text-secondary hover:bg-gray-100 transition-colors">
          <Edit3 size={13} />
          <span>编辑</span>
        </button>
        <button className="ml-auto text-[13px] text-primary hover:underline">
          打开知识库
        </button>
      </div>
    </div>
  );
}
