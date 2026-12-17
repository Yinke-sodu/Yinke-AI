import { useEffect, useRef, useState } from 'react';
import lottie from 'lottie-web';
import { Plus, FileText, ChevronDown, Check, BookOpen, X as XIcon } from 'lucide-react';
import waveformAnimation from '../assets/waveform.json';
import modelIcon from '../assets/model-icon.png';

const TEXT_EXTENSIONS = new Set([
  'txt', 'md', 'markdown', 'json', 'csv', 'tsv', 'log', 'xml', 'yml', 'yaml',
  'js', 'jsx', 'ts', 'tsx', 'css', 'html', 'py', 'java', 'go', 'rs', 'sh',
  'sql', 'toml', 'ini', 'conf',
]);
const MAX_TEXT_SIZE = 1024 * 1024;
const CONTEXT_LIMIT = 128000;

function estimateTokens(messages) {
  const text = messages.map((message) => message.content || '').join('\n');
  const cjkCount = (text.match(/[一-鿿]/g) || []).length;
  return Math.round(cjkCount + (text.length - cjkCount) / 4);
}

function formatTokens(count) {
  return count >= 1000 ? `${(count / 1000).toFixed(1)}K` : String(count);
}

export default function Composer({ onSend, onStop, pending, placeholder, variant = 'docked', messages = [], models = [], model = '', onModelChange = () => {}, modelName = '', modelOnline = false, knowledgeLabel = '', headerChips = [], showAttach = true, style }) {
  const [value, setValue] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [contextOpen, setContextOpen] = useState(false);
  const [autoOpen, setAutoOpen] = useState(false);
  const [autoEnabled, setAutoEnabled] = useState(false);
  const [recording, setRecording] = useState(false);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const composingRef = useRef(false);
  const contextRef = useRef(null);
  const autoRef = useRef(null);

  const inputTokens = estimateTokens(messages.filter((message) => message.role === 'user'));
  const outputTokens = estimateTokens(messages.filter((message) => message.role === 'assistant'));
  const usedTokens = inputTokens + outputTokens;
  const requestCount = messages.filter((message) => message.role === 'user').length;
  const contextPercent = Math.min(100, Math.round((usedTokens / CONTEXT_LIMIT) * 100));
  const usedTokensLabel = `${(usedTokens / 1000).toFixed(1)}K`;

  useEffect(() => {
    if (!contextOpen) return undefined;
    function handleOutsideClick(event) {
      if (contextRef.current && !contextRef.current.contains(event.target)) {
        setContextOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [contextOpen]);

  useEffect(() => {
    if (!autoOpen) return undefined;
    function handleOutsideClick(event) {
      if (autoRef.current && !autoRef.current.contains(event.target)) {
        setAutoOpen(false);
      }
    }
    function handleEscape(event) {
      if (event.key === 'Escape') setAutoOpen(false);
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [autoOpen]);

  async function handleFiles(event) {
    const picked = Array.from(event.target.files || []);
    event.target.value = '';
    if (picked.length === 0) return;

    const loaded = await Promise.all(
      picked.map(async (file) => {
        const extension = file.name.split('.').pop()?.toLowerCase() || '';
        const readable = TEXT_EXTENSIONS.has(extension) && file.size <= MAX_TEXT_SIZE;
        let content = null;
        if (readable) {
          try {
            content = await file.text();
          } catch {
            content = null;
          }
        }
        return {
          id: `${file.name}-${file.size}-${file.lastModified}`,
          name: file.name,
          content,
        };
      }),
    );

    setAttachments((prev) => [...prev, ...loaded]);
  }

  function removeAttachment(id) {
    setAttachments((prev) => prev.filter((item) => item.id !== id));
  }

  function buildMessage(text) {
    const blocks = attachments.map((item) =>
      item.content === null
        ? `【附件：${item.name}】（未读取内容）`
        : `【附件：${item.name}】\n\`\`\`\n${item.content}\n\`\`\``,
    );
    return [text, ...blocks].filter(Boolean).join('\n\n');
  }

  function submit() {
    const text = value.trim();
    if ((!text && attachments.length === 0) || pending) return;
    onSend(buildMessage(text));
    setValue('');
    setAttachments([]);
    requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  }

  function handleKeyDown(event) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'a') {
      event.preventDefault();
      textareaRef.current?.select();
      return;
    }
    if (event.key !== 'Enter' || event.shiftKey) return;
    if (event.nativeEvent.isComposing || composingRef.current) return;
    event.preventDefault();
    submit();
  }

  return (
    <div className={`composer composer-${variant}`} style={style}>
      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="composer-file-input"
        onChange={handleFiles}
      />

      {attachments.length > 0 && (
        <div className="composer-attachments">
          {attachments.map((item) => (
            <span className="attachment-chip" key={item.id}>
              <FileIcon />
              <span className="attachment-name">{item.name}</span>
              <button
                type="button"
                className="attachment-remove"
                aria-label={`移除附件 ${item.name}`}
                onClick={() => removeAttachment(item.id)}
              >
                <CloseIcon />
              </button>
            </span>
          ))}
        </div>
      )}

      {headerChips.length > 0 && (
        <div className="composer-attachments">
          {headerChips.map((chip, index) => (
            <span className="attachment-chip" key={`${chip.name}-${index}`}>
              {chip.icon ? (
                <img
                  src={chip.icon}
                  alt=""
                  style={{ width: 16, height: 16, flexShrink: 0 }}
                />
              ) : (
                <FileIcon />
              )}
              <span className="attachment-name">{chip.name}</span>
              {chip.onRemove && (
                <button
                  type="button"
                  className="attachment-remove"
                  aria-label={`移除 ${chip.name}`}
                  onClick={chip.onRemove}
                >
                  <CloseIcon />
                </button>
              )}
            </span>
          ))}
        </div>
      )}

      <textarea
        ref={textareaRef}
        className="composer-input"
        rows={1}
        value={value}
        placeholder={placeholder}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        onCompositionStart={() => {
          composingRef.current = true;
        }}
        onCompositionEnd={() => {
          composingRef.current = false;
        }}
        autoFocus={variant === 'welcome'}
      />

      <div className="composer-toolbar">
        <div className="composer-tools">
          {knowledgeLabel && (
            <button type="button" className="tool-chip" aria-label={knowledgeLabel}>
              <BookOpen size={14} strokeWidth={2} />
              <span>{knowledgeLabel}</span>
            </button>
          )}
          {showAttach && (
            <button
              type="button"
              className="tool-square"
              aria-label="添加文件"
              title="上传本地文件"
              onClick={() => fileInputRef.current?.click()}
            >
              <PlusIcon />
            </button>
          )}
          <div className="auto-menu-wrap" ref={autoRef}>
            <button
              type="button"
              className={`tool-chip auto-chip ${autoOpen ? 'active' : ''}`}
              aria-label={autoEnabled || !model ? 'Auto' : model}
              aria-haspopup="menu"
              aria-expanded={autoOpen}
              onClick={() => setAutoOpen((prev) => !prev)}
            >
              <span>{autoEnabled || !model ? 'Auto' : model}</span>
              <ChevronDown size={14} strokeWidth={2} />
            </button>

            {autoOpen && (
              <div
                className={`auto-menu ${autoEnabled ? 'auto-menu-compact' : ''}`}
                role="menu"
              >
                <div className="auto-menu-head">
                  <span className="auto-menu-brand">
                    <img className="auto-menu-logo" src="/assets/logo.png" alt="" />
                    <span>GEAK AI</span>
                  </span>
                  <button
                    type="button"
                    className={`auto-switch ${autoEnabled ? 'on' : ''}`}
                    role="switch"
                    aria-checked={autoEnabled}
                    aria-label="智能选择模型"
                    onClick={() => setAutoEnabled((prev) => !prev)}
                  >
                    <span className="auto-switch-knob" />
                  </button>
                </div>

                {autoEnabled ? (
                  <>
                    <span className="auto-menu-divider" />
                    <p className="auto-menu-hint">
                      GEAK AI 基于效果和速度帮您选择最优模型
                    </p>
                  </>
                ) : (
                  <>
                    <span className="auto-menu-divider" />

                    <div className="auto-menu-group-title">内置模型</div>

                    <div className="auto-menu-list">
                      {models.length === 0 ? (
                        <p className="auto-menu-empty">暂无可用模型</p>
                      ) : (
                        models.map((item) => (
                          <button
                            key={item}
                            type="button"
                            className="auto-menu-item"
                            role="menuitemradio"
                            aria-checked={model === item}
                            onClick={() => {
                              onModelChange(item);
                              setAutoOpen(false);
                            }}
                          >
                            <span className="auto-menu-item-main">
                              <img className="auto-menu-model-icon" src={modelIcon} alt="" />
                              <span>{item}</span>
                            </span>
                            <span className="auto-menu-item-state">
                              {model === item && <Check size={16} strokeWidth={2} />}
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="composer-actions">
          <div className={`context-progress ${contextOpen ? 'open' : ''}`} ref={contextRef}>
            <button
              type="button"
              className="context-progress-button"
              aria-label={`本轮上下文 ${contextPercent}%`}
              aria-expanded={contextOpen}
              onClick={() => setContextOpen((prev) => !prev)}
            >
              <ContextRing percent={contextPercent} />
            </button>
            <div className="context-popover" role="tooltip">
              <div className="context-popover-usage">
                <div className="context-popover-head">
                  <span>本轮上下文 {contextPercent}%</span>
                  <span>{usedTokensLabel} / 128.0K</span>
                </div>
                <div className="context-popover-bar">
                  <span style={{ width: `${contextPercent}%` }} />
                </div>
              </div>
              <div className="context-popover-detail">
                <div className="context-popover-model">
                  <div className="context-popover-model-name">
                    <span>{modelName}</span>
                    <span className={`context-popover-badge ${modelOnline ? '' : 'offline'}`}>
                      {modelOnline ? '在线' : '离线'}
                    </span>
                  </div>
                  <div className="context-popover-stats">
                    输入 {formatTokens(inputTokens)} · 输出 {formatTokens(outputTokens)} · {requestCount} 次
                  </div>
                </div>
                <div className="context-popover-divider" />
                <div className="context-popover-total">
                  <span className="context-popover-total-label">总会话用量</span>
                  <span className="context-popover-total-value">{formatTokens(usedTokens)}</span>
                </div>
              </div>
            </div>
          </div>
          {pending || value.trim() || attachments.length > 0 ? (
            <button
              type="button"
              className={`send-button ${pending ? 'send-button-stop' : ''}`}
              onClick={pending ? onStop : submit}
              disabled={!pending && !value.trim() && attachments.length === 0}
              aria-label={pending ? '停止生成' : '发送消息'}
              title={pending ? '停止生成' : '发送'}
            >
              {pending ? <StopIcon /> : <SendIcon />}
            </button>
          ) : (
            <button
              type="button"
              className={`mic-button ${recording ? 'recording' : ''}`}
              aria-label={recording ? '停止录音' : '语音输入'}
              onClick={() => setRecording((prev) => !prev)}
            >
              {recording ? <WaveformIcon /> : <MicIcon />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function PlusIcon() {
  return <Plus size={14} strokeWidth={1.8} />;
}

function ContextRing({ percent }) {
  const radius = 6;
  const circumference = 2 * Math.PI * radius;
  return (
    <svg viewBox="0 0 14 14" width="14" height="14" fill="none">
      <circle cx="7" cy="7" r={radius} stroke="#E6E6EB" strokeWidth="1.333" />
      <circle
        cx="7"
        cy="7"
        r={radius}
        stroke="#000"
        strokeWidth="1.333"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - percent / 100)}
        transform="rotate(-90 7 7)"
      />
    </svg>
  );
}

function MicIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.17"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="5.25" y="0.6" width="3.5" height="7.6" rx="1.75" />
      <path d="M2.92 5.83v1.16a4.085 4.085 0 0 0 8.17 0V5.83" />
      <path d="M7 11.08v1.92" />
    </svg>
  );
}

function WaveformIcon() {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return undefined;
    const animation = lottie.loadAnimation({
      container: containerRef.current,
      renderer: 'svg',
      loop: true,
      autoplay: true,
      animationData: waveformAnimation,
    });
    return () => animation.destroy();
  }, []);

  return <div ref={containerRef} className="waveform-lottie" />;
}

function SendIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.33"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M1.33 6 6 1.33 10.67 6" />
      <path d="M6 1.33v9.34" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
      <rect width="10" height="10" rx="2" fill="currentColor" />
    </svg>
  );
}

function FileIcon() {
  return <FileText size={13} strokeWidth={1.7} />;
}

function CloseIcon() {
  return <XIcon size={12} strokeWidth={2} />;
}
