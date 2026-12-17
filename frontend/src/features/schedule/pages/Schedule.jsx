import { useEffect, useMemo, useRef, useState } from 'react';
import { Brain, Check, CircleEllipsis, CirclePlay, Pencil, RefreshCw } from 'lucide-react';
import Composer from '../../../components/Composer';
import TaskEditorDialog from '../components/TaskEditorDialog';
import { DEFAULT_TASKS, QUESTIONS, RECOMMENDATIONS, formatSchedule } from '../data';
import '../schedule.css';

const STORAGE_KEY = 'geak-schedule';
const STEP_KEYS = QUESTIONS.map((question) => question.key);

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object') return null;
    const validStep = [...STEP_KEYS, 'recommend', 'list'].includes(data.step);
    return validStep ? data : null;
  } catch {
    return null;
  }
}

function createBlankTask() {
  return {
    id: `task-${Date.now()}`,
    title: '新的定时任务',
    desc: '',
    content: '',
    repeat: '每周',
    frequency: '星期五',
    time: '12:00',
  };
}

export default function SchedulePage({ composerProps = {}, onAsk, onExit, newTaskSignal = 0 }) {
  const [flow, setFlow] = useState(() => {
    const saved = loadState();
    const savedAnswers = saved?.answers && typeof saved.answers === 'object' ? saved.answers : {};
    const savedOrder = Array.isArray(saved?.order)
      ? saved.order.filter((id) => RECOMMENDATIONS.some((item) => item.id === id))
      : [];
    return {
      step: saved?.step || 'focus',
      answers: {
        focus: typeof savedAnswers.focus === 'string' ? savedAnswers.focus : '',
        trouble: typeof savedAnswers.trouble === 'string' ? savedAnswers.trouble : '',
        goal: Array.isArray(savedAnswers.goal) ? savedAnswers.goal : [],
      },
      tasks: Array.isArray(saved?.tasks) ? saved.tasks : DEFAULT_TASKS,
      selected: Array.isArray(saved?.selected)
        ? saved.selected
        : RECOMMENDATIONS.slice(0, 2).map((item) => item.id),
      order: [
        ...savedOrder,
        ...RECOMMENDATIONS.map((item) => item.id).filter((id) => !savedOrder.includes(id)),
      ],
    };
  });
  const [editor, setEditor] = useState(null);
  const [prefOpen, setPrefOpen] = useState(false);
  const [prefStep, setPrefStep] = useState(0);
  const lastSignalRef = useRef(newTaskSignal);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(flow));
  }, [flow]);

  useEffect(() => {
    if (newTaskSignal === lastSignalRef.current) return;
    lastSignalRef.current = newTaskSignal;
    if (newTaskSignal > 0) {
      setEditor({ isNew: true, task: createBlankTask() });
    }
  }, [newTaskSignal]);

  const orderedRecommendations = useMemo(
    () =>
      flow.order
        .map((id) => RECOMMENDATIONS.find((item) => item.id === id))
        .filter(Boolean)
        .slice(0, 4),
    [flow.order],
  );

  function goTo(step) {
    setFlow((prev) => ({ ...prev, step }));
  }

  function handleBack() {
    const index = STEP_KEYS.indexOf(flow.step);
    if (index <= 0) {
      onExit?.();
      return;
    }
    goTo(STEP_KEYS[index - 1]);
  }

  function handleSelect(question, option) {
    if (question.multiple) {
      setFlow((prev) => {
        const list = Array.isArray(prev.answers[question.key]) ? prev.answers[question.key] : [];
        const next = list.includes(option)
          ? list.filter((item) => item !== option)
          : [...list, option];
        return { ...prev, answers: { ...prev.answers, [question.key]: next } };
      });
      return;
    }

    setFlow((prev) => {
      const index = STEP_KEYS.indexOf(question.key);
      return {
        ...prev,
        answers: { ...prev.answers, [question.key]: option },
        step: STEP_KEYS[index + 1] || 'recommend',
      };
    });
  }

  function toggleRecommendation(id) {
    setFlow((prev) => ({
      ...prev,
      selected: prev.selected.includes(id)
        ? prev.selected.filter((item) => item !== id)
        : [...prev.selected, id],
    }));
  }

  function refreshRecommendations() {
    setFlow((prev) => {
      const order = [...prev.order.slice(4), ...prev.order.slice(0, 4)];
      const visible = new Set(order.slice(0, 4));
      return { ...prev, order, selected: prev.selected.filter((id) => visible.has(id)) };
    });
  }

  function handleGenerate() {
    setFlow((prev) => {
      const picked = RECOMMENDATIONS.filter((item) => prev.selected.includes(item.id));
      if (picked.length === 0) return prev;
      const existing = new Set(prev.tasks.map((item) => item.id));
      const additions = picked
        .filter((item) => !existing.has(`rec-${item.id}`))
        .map((item) => ({
          id: `rec-${item.id}`,
          title: item.title,
          desc: item.desc,
          content: item.content,
          repeat: item.repeat,
          frequency: item.frequency,
          time: item.time,
        }));
      return { ...prev, step: 'list', tasks: [...additions, ...prev.tasks] };
    });
  }

  function runTask(task) {
    onAsk?.(`立即执行定时任务「${task.title}」：${task.content || task.title}`);
  }

  function selectPreferenceOption(question, option) {
    if (question.multiple) {
      handleSelect(question, option);
      return;
    }
    setFlow((prev) => ({
      ...prev,
      answers: { ...prev.answers, [question.key]: option },
    }));
  }

  function handlePreferenceNext() {
    if (prefStep < 2) {
      setPrefStep(prefStep + 1);
      return;
    }
    refreshRecommendations();
    setPrefOpen(false);
    setPrefStep(0);
  }

  function openTask(task) {
    setEditor({ isNew: false, task });
  }

  function openTemplate(template) {
    setEditor({ isNew: true, task: { ...template, id: `task-${Date.now()}` } });
  }

  function saveEditor(values) {
    if (!editor) return;
    const nextTask = {
      ...editor.task,
      ...values,
      desc: editor.task.desc || values.content.slice(0, 40),
    };
    setFlow((prev) => ({
      ...prev,
      step: 'list',
      tasks: editor.isNew
        ? [nextTask, ...prev.tasks]
        : prev.tasks.map((item) => (item.id === nextTask.id ? nextTask : item)),
    }));
    setEditor(null);
  }

  const questionIndex = STEP_KEYS.indexOf(flow.step);
  const question = questionIndex >= 0 ? QUESTIONS[questionIndex] : null;
  const prefQuestion = [QUESTIONS[2], QUESTIONS[1], QUESTIONS[0]][prefStep];

  return (
    <>
      <div className="schedule-scroll">
        {question && (
          <div className="schedule-page schedule-question">
            <h1 className="schedule-title">{question.title}</h1>

            <div className="schedule-options">
              {question.options.map((option) => {
                const active = question.multiple
                  ? (flow.answers[question.key] || []).includes(option)
                  : flow.answers[question.key] === option;
                return (
                  <button
                    key={option}
                    type="button"
                    className={`schedule-option ${active ? 'is-active' : ''}`}
                    onClick={() => handleSelect(question, option)}
                  >
                    <span className="schedule-radio">
                      {active && <Check size={11} strokeWidth={3.2} />}
                    </span>
                    <span>{option}</span>
                  </button>
                );
              })}
            </div>

            <div className="schedule-actions">
              {question.multiple ? (
                <>
                  <button type="button" className="schedule-btn" onClick={() => goTo('recommend')}>
                    跳过
                  </button>
                  <button type="button" className="schedule-btn" onClick={() => goTo('recommend')}>
                    下一步
                  </button>
                </>
              ) : (
                <button type="button" className="schedule-btn" onClick={handleBack}>
                  上一步
                </button>
              )}
            </div>
          </div>
        )}

        {flow.step === 'recommend' && (
          <div className="schedule-page">
            <div className="schedule-block">
              <div className="schedule-head">
                <h1 className="schedule-title schedule-title-inline">为你推荐</h1>
                <div className="schedule-head-actions">
                  <button
                    type="button"
                    className="schedule-generate"
                    disabled={flow.selected.length === 0}
                    onClick={handleGenerate}
                  >
                    生成定制方案
                  </button>
                  <button
                    type="button"
                    className="schedule-refresh"
                    aria-label="换一批"
                    onClick={refreshRecommendations}
                  >
                    <RefreshCw size={16} strokeWidth={1.6} />
                  </button>
                </div>
              </div>
              <p className="schedule-subtitle">根据你的目标、困扰和 AI 助理偏好生成</p>
            </div>

            <div className="schedule-grid">
              {orderedRecommendations.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`schedule-card ${
                    flow.selected.includes(item.id) ? 'is-selected' : ''
                  }`}
                  onClick={() => toggleRecommendation(item.id)}
                >
                  <span className="schedule-card-head">
                    <span className="schedule-card-title">{item.title}</span>
                    <span className="schedule-card-cadence">{item.repeat}</span>
                  </span>
                  <span className="schedule-card-desc">{item.desc}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {flow.step === 'list' && (
          <div className="schedule-page">
            <section className="schedule-section">
              <h2 className="schedule-section-label">进行中</h2>
              {flow.tasks.length === 0 ? (
                <p className="schedule-empty">暂无进行中的定时任务</p>
              ) : (
                <div className="schedule-grid">
                  {flow.tasks.map((task) => (
                    <div
                      key={task.id}
                      className="schedule-card schedule-card-task"
                      role="button"
                      tabIndex={0}
                      onClick={() => runTask(task)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          runTask(task);
                        }
                      }}
                    >
                      <span className="schedule-card-body">
                        <span className="schedule-card-head">
                          <span className="schedule-card-title">{task.title}</span>
                        </span>
                        {task.desc && (
                          <span className="schedule-card-desc is-muted">{task.desc}</span>
                        )}
                      </span>
                      <span className="schedule-task-divider" />
                      <span className="schedule-task-time">{formatSchedule(task)}</span>
                      <span className="schedule-task-actions">
                        <button
                          type="button"
                          className="schedule-task-action"
                          aria-label="运行任务"
                          data-tooltip="运行任务"
                          onClick={(event) => {
                            event.stopPropagation();
                            runTask(task);
                          }}
                        >
                          <CirclePlay size={16} strokeWidth={1.33} />
                        </button>
                        <button
                          type="button"
                          className="schedule-task-action"
                          aria-label="编辑任务"
                          data-tooltip="编辑任务"
                          onClick={(event) => {
                            event.stopPropagation();
                            openTask(task);
                          }}
                        >
                          <Pencil size={16} strokeWidth={1.33} />
                        </button>
                        <button
                          type="button"
                          className="schedule-task-action"
                          aria-label="更多"
                          data-tooltip="更多"
                          onClick={(event) => {
                            event.stopPropagation();
                            openTask(task);
                          }}
                        >
                          <CircleEllipsis size={16} strokeWidth={1.33} />
                        </button>
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="schedule-section">
              <div className="schedule-section-head">
                <h2 className="schedule-section-label">推荐方案</h2>
                <div className="schedule-section-actions">
                  <button
                    type="button"
                    className="schedule-refresh"
                    aria-label="调整推荐偏好"
                    aria-pressed={prefOpen}
                    title="调整推荐偏好"
                    onClick={() => {
                      setPrefOpen((prev) => !prev);
                      setPrefStep(0);
                    }}
                  >
                    <Brain size={16} strokeWidth={2} />
                  </button>
                  <button
                    type="button"
                    className="schedule-refresh"
                    aria-label="换一批推荐方案"
                    title="换一批推荐方案"
                    onClick={refreshRecommendations}
                  >
                    <RefreshCw size={16} strokeWidth={2} />
                  </button>
                </div>
              </div>
              {prefOpen ? (
                <div className="schedule-preference">
                  <h3 className="schedule-preference-title">{prefQuestion.title}</h3>
                  <div className="schedule-preference-options">
                    {prefQuestion.options.map((option) => {
                      const active = prefQuestion.multiple
                        ? (flow.answers[prefQuestion.key] || []).includes(option)
                        : flow.answers[prefQuestion.key] === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          className={`schedule-preference-option ${active ? 'is-active' : ''}`}
                          onClick={() => selectPreferenceOption(prefQuestion, option)}
                        >
                          <span className="schedule-preference-radio">
                            {active && <Check size={9} strokeWidth={3.2} />}
                          </span>
                          <span>{option}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="schedule-preference-actions">
                    <button
                      type="button"
                      className="schedule-preference-btn"
                      onClick={handlePreferenceNext}
                    >
                      下一步
                    </button>
                  </div>
                </div>
              ) : (
                <div className="schedule-grid schedule-rec-list">
                  {orderedRecommendations.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="schedule-card"
                      onClick={() => openTemplate(item)}
                    >
                      <span className="schedule-card-head">
                        <span className="schedule-card-title">{item.title}</span>
                        <span className="schedule-card-cadence">{item.repeat}</span>
                      </span>
                      <span className="schedule-card-desc">{item.desc}</span>
                    </button>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>

      <div className="composer-dock schedule-composer">
        <div className="composer-dock-inner">
          <Composer variant="welcome" onSend={onAsk} placeholder="有问题尽管问" {...composerProps} />
        </div>
      </div>

      {editor && (
        <TaskEditorDialog
          task={editor.task}
          onCancel={() => setEditor(null)}
          onConfirm={saveEditor}
        />
      )}
    </>
  );
}
