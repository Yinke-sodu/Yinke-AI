import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronRight } from 'lucide-react';
import { FREQUENCY_OPTIONS, REPEAT_OPTIONS } from '../data';

function buildTitle(text) {
  const cleaned = text
    .trim()
    .replace(/^(帮我|帮忙|请|麻烦|我想要|我希望)/, '')
    .trim();
  const firstClause = cleaned.split(/[，。；！？,.!?;\n]/)[0].trim();
  let base = firstClause || cleaned;
  if (base.length > 14) {
    const head = base.slice(0, 14);
    const cut = Math.max(
      head.lastIndexOf('、'),
      head.lastIndexOf(' '),
      head.lastIndexOf('和'),
      head.lastIndexOf('与'),
    );
    base = cut > 4 ? head.slice(0, cut) : head;
  }
  return base.replace(/[、，,和与及的地得\s]+$/, '');
}

export default function TaskEditorDialog({ task, onCancel, onConfirm }) {
  const [title, setTitle] = useState(task.title || '');
  const [titleEdited, setTitleEdited] = useState(false);
  const [content, setContent] = useState(task.content || '');
  const [repeat, setRepeat] = useState(task.repeat || '每周');
  const [frequency, setFrequency] = useState(task.frequency || '星期五');
  const [time, setTime] = useState(task.time || '12:00');

  useEffect(() => {
    function handleKey(event) {
      if (event.key === 'Escape') onCancel();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onCancel]);

  function handleRepeatChange(next) {
    setRepeat(next);
    const options = FREQUENCY_OPTIONS[next] || [];
    if (!options.includes(frequency)) setFrequency(options[0] || '');
  }

  function handleConfirm() {
    onConfirm({
      title: title.trim() || task.title || '新的定时任务',
      content: content.trim(),
      repeat,
      frequency,
      time,
    });
  }

  const frequencyOptions = FREQUENCY_OPTIONS[repeat] || [];

  return createPortal(
    <div className="schedule-overlay" role="presentation" onMouseDown={onCancel}>
      <div
        className="schedule-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="编辑定时任务"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="schedule-dialog-head">
          <h2 className="schedule-dialog-title">编辑定时任务</h2>
          <button
            type="button"
            className="schedule-dialog-close"
            aria-label="关闭"
            onClick={onCancel}
          >
            <X size={14} strokeWidth={1.8} />
          </button>
        </header>

        <div className="schedule-dialog-body">
          <input
            className="schedule-input"
            type="text"
            value={title}
            placeholder="输入标题"
            onChange={(event) => {
              setTitle(event.target.value);
              setTitleEdited(true);
            }}
          />

          <textarea
            className="schedule-textarea"
            value={content}
            placeholder="描述这个定时任务要做什么"
            onChange={(event) => {
              const next = event.target.value;
              setContent(next);
              if (!titleEdited) {
                const generated = buildTitle(next);
                if (generated) setTitle(generated);
              }
            }}
          />

          <div className="schedule-repeat">
            <div className="schedule-row">
              <span className="schedule-row-label">重复</span>
              <span className="schedule-row-value">
                <select
                  value={repeat}
                  aria-label="重复"
                  onChange={(event) => handleRepeatChange(event.target.value)}
                >
                  {REPEAT_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <ChevronRight size={15} strokeWidth={1.5} />
              </span>
            </div>

            <div className="schedule-row">
              <span className="schedule-row-label">频率</span>
              <span className="schedule-row-value">
                <select
                  value={frequency}
                  aria-label="频率"
                  onChange={(event) => setFrequency(event.target.value)}
                >
                  {frequencyOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <ChevronRight size={15} strokeWidth={1.5} />
              </span>
            </div>

            <div className="schedule-row">
              <span className="schedule-row-label">运行时间</span>
              <span className="schedule-row-value">
                <input
                  type="time"
                  value={time}
                  aria-label="运行时间"
                  onChange={(event) => setTime(event.target.value)}
                />
                <ChevronRight size={15} strokeWidth={1.5} />
              </span>
            </div>
          </div>
        </div>

        <footer className="schedule-dialog-foot">
          <button type="button" className="schedule-btn-ghost" onClick={onCancel}>
            取消
          </button>
          <button type="button" className="schedule-btn-primary" onClick={handleConfirm}>
            确定
          </button>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
