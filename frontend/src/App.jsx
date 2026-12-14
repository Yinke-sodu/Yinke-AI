import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, Bell, CircleAlert } from 'lucide-react';
import Sidebar from './components/Sidebar';
import MessageList from './components/MessageList';
import Composer from './components/Composer';
import ConfirmDialog from './components/ConfirmDialog';
import Toast from './components/Toast';
import AssistantPage from './components/AssistantPage';
import SettingsPage from './components/SettingsPage';
import { streamChat } from './lib/streamChat';
import KnowledgeOverviewPage from './features/knowledge/pages/Overview';
import KnowledgeChatPage from './features/knowledge/pages/Chat';
import KnowledgeModelConfigPage from './features/knowledge/pages/ModelConfig';
import SchedulePage from './features/schedule/pages/Schedule';

const STORAGE_KEY = 'local-ai-chat:conversations';
const DEFAULT_MODEL = 'qwen3.5:4b';
const ASSISTANT_SUGGESTIONS = [
  '我的 NAS 磁盘还剩多少空间？',
  '帮我看看现在有哪些 Docker 容器在运行。',
  '帮我在文件里搜一下文件名包含「发票」的文档。',
];

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
}

function createConversation() {
  return {
    id: createId(),
    title: '新对话',
    messages: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

function loadConversations() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter(
      (item) =>
        item &&
        typeof item.id === 'string' &&
        Array.isArray(item.messages) &&
        item.messages.every(
          (message) =>
            message &&
            ['user', 'assistant'].includes(message.role) &&
            typeof message.content === 'string',
        ),
    );
  } catch {
    return [];
  }
}

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const page = location.pathname.startsWith('/knowledge')
    ? 'kb'
    : location.pathname === '/assistant'
      ? 'assistant'
      : location.pathname === '/settings'
        ? 'settings'
        : location.pathname === '/schedule'
          ? 'schedule'
          : 'chat';
  const [conversations, setConversations] = useState(loadConversations);
  const [activeId, setActiveId] = useState(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [draftAssistant, setDraftAssistant] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [clearGroupTarget, setClearGroupTarget] = useState(null);
  const [health, setHealth] = useState({ status: 'checking', model: DEFAULT_MODEL, modelReady: true });
  const [model, setModel] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [newTaskSignal, setNewTaskSignal] = useState(0);
  const lastFailedMessage = useRef('');
  const abortRef = useRef(null);
  const toastTimerRef = useRef(null);

  function showToast() {
    setToastVisible(true);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastVisible(false), 3000);
  }

  useEffect(() => () => clearTimeout(toastTimerRef.current), []);

  const activeConversation =
    conversations.find((item) => item.id === activeId && !item.kb) || null;
  const messages = activeConversation?.messages ?? [];
  const emptyAssistant = activeConversation?.assistant || draftAssistant;

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
  }, [conversations]);

  async function checkHealth() {
    setHealth((prev) => ({ ...prev, status: 'checking' }));
    try {
      const response = await fetch('/api/health');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Ollama 未连接');
      const installed = data.installedModels || [];
      setHealth({
        status: 'online',
        model: data.model || DEFAULT_MODEL,
        modelReady: Boolean(data.modelReady),
        installedModels: installed,
      });
      setModel((prev) =>
        prev && installed.includes(prev) ? prev : data.model || DEFAULT_MODEL,
      );
    } catch (err) {
      setHealth({
        status: 'offline',
        model: DEFAULT_MODEL,
        modelReady: false,
        detail: err.message,
      });
    }
  }

  useEffect(() => {
    checkHealth();
  }, []);

  function updateConversation(id, updater) {
    setConversations((prev) =>
      prev.map((item) =>
        item.id === id ? { ...updater(item), updatedAt: Date.now() } : item,
      ),
    );
  }

  async function requestReply(conversationId, requestMessages) {
    setPending(true);
    setError('');

    const controller = new AbortController();
    abortRef.current = controller;

    const assistantId = createId();
    updateConversation(conversationId, (item) => ({
      ...item,
      messages: [
        ...item.messages,
        { id: assistantId, role: 'assistant', content: '', createdAt: Date.now() },
      ],
    }));

    try {
      await streamChat({
        messages: requestMessages,
        model,
        signal: controller.signal,
        onDelta: (_delta, full) => {
          updateConversation(conversationId, (item) => ({
            ...item,
            messages: item.messages.map((message) =>
              message.id === assistantId ? { ...message, content: full } : message,
            ),
          }));
        },
      });
      setHealth((prev) =>
        prev.status === 'online' ? prev : { ...prev, status: 'online', modelReady: true },
      );
      showToast();
    } catch (err) {
      // 用户主动停止生成时不提示错误
      if (err.name === 'AbortError') return;
      // 尚未收到任何内容时移除空气泡
      updateConversation(conversationId, (item) => {
        const target = item.messages.find((message) => message.id === assistantId);
        if (target && !target.content) {
          return {
            ...item,
            messages: item.messages.filter((message) => message.id !== assistantId),
          };
        }
        return item;
      });
      const message =
        err instanceof TypeError
          ? '无法连接到后端服务（http://localhost:3001），请确认后端已启动。'
          : err.message;
      setError(message);
      checkHealth();
    } finally {
      abortRef.current = null;
      setPending(false);
    }
  }

  function stopReply() {
    abortRef.current?.abort();
  }

  async function sendMessage(rawText) {
    const text = rawText.trim();
    if (!text || pending) return;

    setError('');
    lastFailedMessage.current = text;

    let conversationId = activeId;
    let baseMessages = messages;

    if (!conversationId) {
      const conversation = { ...createConversation(), assistant: draftAssistant || undefined };
      conversationId = conversation.id;
      baseMessages = [];
      setConversations((prev) => [conversation, ...prev]);
      setActiveId(conversationId);
    }

    const userMessage = { role: 'user', content: text, createdAt: Date.now() };
    const nextMessages = [...baseMessages, userMessage];

    updateConversation(conversationId, (item) => ({
      ...item,
      title:
        item.messages.length === 0
          ? text.replace(/\s+/g, ' ').slice(0, 22) || '新对话'
          : item.title,
      messages: nextMessages,
    }));

    await requestReply(conversationId, nextMessages);
  }

  async function handleRegenerate(index) {
    if (pending || !activeConversation) return;
    const target = messages[index];
    if (!target || target.role !== 'user') return;

    const truncated = messages.slice(0, index + 1);
    updateConversation(activeConversation.id, (item) => ({
      ...item,
      messages: truncated,
    }));
    await requestReply(activeConversation.id, truncated);
  }

  function handleNewChat() {
    setActiveId(null);
    setDraftAssistant(null);
    navigate('/');
    setError('');
    setSidebarOpen(false);
  }

  function handleSelectConversation(id) {
    const conversation = conversations.find((item) => item.id === id);
    setActiveId(id);
    setDraftAssistant(null);
    navigate(conversation?.kb ? '/knowledge/chat' : '/');
    setError('');
    setSidebarOpen(false);
  }

  function handleOpenAssistantChat(assistant) {
    setActiveId(null);
    setDraftAssistant(assistant);
    navigate('/');
    setError('');
    setSidebarOpen(false);
  }

  function requestDeleteConversation(id) {
    setDeleteTarget(conversations.find((item) => item.id === id) || null);
  }

  function confirmDeleteConversation() {
    if (!deleteTarget) return;
    const { id } = deleteTarget;
    setConversations((prev) => prev.filter((item) => item.id !== id));
    if (id === activeId) {
      setActiveId(null);
      setError('');
    }
    setDeleteTarget(null);
  }

  function requestClearGroup(group) {
    const hasItems = conversations.some((item) =>
      group === 'project' ? Boolean(item.assistant) : !item.assistant,
    );
    if (!hasItems) return;
    setClearGroupTarget(group);
  }

  function confirmClearGroup() {
    const group = clearGroupTarget;
    if (!group) return;
    const belongsToGroup = (item) =>
      group === 'project' ? Boolean(item.assistant) : !item.assistant;

    setConversations((prev) => prev.filter((item) => !belongsToGroup(item)));
    if (activeConversation && belongsToGroup(activeConversation)) {
      setActiveId(null);
      setDraftAssistant(null);
      setError('');
    }
    setClearGroupTarget(null);
  }

  function handleRetry() {
    if (pending) return;
    const lastMessage = messages[messages.length - 1];
    if (activeConversation && lastMessage?.role === 'user') {
      requestReply(activeConversation.id, messages);
      return;
    }
    if (lastFailedMessage.current) sendMessage(lastFailedMessage.current);
  }

  async function handleAskFromSchedule(text) {
    navigate('/');
    await sendMessage(text);
  }

  const isEmpty = messages.length === 0;

  return (
    <div className="app">
      <Sidebar
        open={sidebarOpen}
        conversations={conversations}
        activeId={activeId}
        page={page}
        onNewChat={handleNewChat}
        onSelect={handleSelectConversation}
        onDelete={requestDeleteConversation}
        onClearGroup={requestClearGroup}
        onOpenAssistant={() => {
          navigate('/assistant');
          setSidebarOpen(false);
        }}
        onOpenKnowledge={() => {
          navigate('/knowledge');
          setSidebarOpen(false);
        }}
        onOpenSchedule={() => {
          navigate('/schedule');
          setSidebarOpen(false);
        }}
        onOpenSettings={() => {
          navigate('/settings');
          setSidebarOpen(false);
        }}
        onClose={() => setSidebarOpen(false)}
      />

      {sidebarOpen && (
        <button
          type="button"
          className="sidebar-overlay"
          aria-label="关闭侧边栏"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="确定删除对话?"
          description="删除后，聊天记录将不可恢复。"
          confirmText="删除"
          onCancel={() => setDeleteTarget(null)}
          onConfirm={confirmDeleteConversation}
        />
      )}

      {clearGroupTarget && (
        <ConfirmDialog
          title={`确定清空全部${clearGroupTarget === 'project' ? '项目' : '对话'}?`}
          description="清空后，所有聊天记录将不可恢复。"
          confirmText="全部清除"
          onCancel={() => setClearGroupTarget(null)}
          onConfirm={confirmClearGroup}
        />
      )}

      <main className="main">
        {page !== 'kb' && (
        <header className="topbar">
          <button
            type="button"
            className="icon-button menu-button"
            aria-label="打开侧边栏"
            onClick={() => setSidebarOpen(true)}
          >
            <MenuIcon />
          </button>

          {page === 'chat' && activeConversation && (
            <span className="topbar-title" title={activeConversation.title}>
              {activeConversation.assistant && (
                <img
                  className="topbar-assistant-avatar"
                  src={activeConversation.assistant.icon}
                  alt=""
                  style={{ background: activeConversation.assistant.iconBg }}
                />
              )}
              {activeConversation.title}
            </span>
          )}

          <div className="topbar-spacer" />

          <div className="topbar-actions">
            {page === 'schedule' ? (
              <button
                type="button"
                className="schedule-new-button"
                onClick={() => setNewTaskSignal((prev) => prev + 1)}
              >
                新建
              </button>
            ) : (
              <button type="button" className="icon-button bell-button" aria-label="通知">
                <BellIcon />
              </button>
            )}
          </div>
        </header>
        )}

        {page === 'assistant' ? (
          <AssistantPage onOpen={handleOpenAssistantChat} />
        ) : page === 'settings' ? (
          <SettingsPage />
        ) : page === 'kb' ? (
          <div className="kb-root">
            {location.pathname === '/knowledge/chat' ? (
              <KnowledgeChatPage
                activeId={activeId}
                conversations={conversations}
                onCreateConversation={(conversation) => {
                  setConversations((prev) => [conversation, ...prev]);
                  setActiveId(conversation.id);
                }}
                onUpdateConversation={updateConversation}
              />
            ) : location.pathname === '/knowledge/model' ? (
              <KnowledgeModelConfigPage />
            ) : (
              <KnowledgeOverviewPage />
            )}
          </div>
        ) : page === 'schedule' ? (
          <SchedulePage
            newTaskSignal={newTaskSignal}
            onAsk={handleAskFromSchedule}
            onExit={() => navigate('/')}
            composerProps={{
              models: health.installedModels || [],
              model,
              onModelChange: setModel,
              modelName: model || health.model,
              modelOnline: health.status === 'online' && health.modelReady,
            }}
          />
        ) : (
          <>
            <div className="chat-scroll">
          {isEmpty ? (
            emptyAssistant ? (
              <section className="assistant-hello">
                <div className="assistant-hello-inner">
                  <div className="assistant-hello-head">
                    <div
                      className="assistant-hello-avatar"
                      style={{ background: emptyAssistant.iconBg }}
                    >
                      <img src={emptyAssistant.icon} alt="" />
                    </div>
                    <div className="assistant-hello-text">
                      <span className="welcome-eyebrow">你好, 我是{emptyAssistant.title}</span>
                      <h1 className="welcome-title">我能帮你做什么</h1>
                    </div>
                  </div>

                  <div className="welcome-composer">
                    {error && (
                      <ErrorBanner
                        error={error}
                        pending={pending}
                        onRetry={handleRetry}
                        onCheck={checkHealth}
                      />
                    )}
                    <Composer
                      variant="welcome"
                      pending={pending}
                      onSend={sendMessage}
                      onStop={stopReply}
                      messages={activeConversation?.messages || []}
                      models={health.installedModels || []}
                      model={model}
                      onModelChange={setModel}
                      modelName={model || health.model}
                      modelOnline={health.status === 'online' && health.modelReady}
                      placeholder="有问题尽管问"
                    />
                  </div>

                  <section className="assistant-recommend">
                    <span className="assistant-recommend-label">为你推荐</span>
                    <div className="assistant-recommend-list">
                      {ASSISTANT_SUGGESTIONS.map((question) => (
                        <button
                          key={question}
                          type="button"
                          className="assistant-recommend-chip"
                          onClick={() => sendMessage(question)}
                        >
                          {question}
                        </button>
                      ))}
                    </div>
                  </section>
                </div>
              </section>
            ) : (
            <section className="welcome">
              <div className="welcome-inner">
                <div className="welcome-head">
                  <img className="welcome-logo" src="/assets/logo-large.png" alt="GEAK AI" />
                  <div className="welcome-heading">
                    <span className="welcome-eyebrow">你好, 我是GEAK AI</span>
                    <h1 className="welcome-title">我能帮你做什么</h1>
                  </div>
                </div>

                <div className="welcome-composer">
                  {error && (
                    <ErrorBanner
                      error={error}
                      pending={pending}
                      onRetry={handleRetry}
                      onCheck={checkHealth}
                    />
                  )}
                  <Composer
                    variant="welcome"
                    pending={pending}
                    onSend={sendMessage}
                    onStop={stopReply}
                    messages={activeConversation?.messages || []}
                    models={health.installedModels || []}
                    model={model}
                    onModelChange={setModel}
                    modelName={model || health.model}
                    modelOnline={health.status === 'online' && health.modelReady}
                    placeholder="有问题尽管问"
                  />
                </div>
              </div>
            </section>
            )
          ) : (
            <div className="chat-container">
              <MessageList messages={messages} pending={pending} onRegenerate={handleRegenerate} />
            </div>
          )}
        </div>

        {!isEmpty && (
          <div className="composer-dock">
            <div className="composer-dock-inner">
              {error && (
                <ErrorBanner
                  error={error}
                  pending={pending}
                  onRetry={handleRetry}
                  onCheck={checkHealth}
                />
              )}
              <Composer
                pending={pending}
                onSend={sendMessage}
                onStop={stopReply}
                messages={activeConversation?.messages || []}
                models={health.installedModels || []}
                model={model}
                onModelChange={setModel}
                modelName={model || health.model}
                modelOnline={health.status === 'online' && health.modelReady}
                placeholder="有问题尽管问"
              />
            </div>
          </div>
        )}
          </>
        )}
      </main>

      <Toast message="AI内容回复生成完成" visible={toastVisible} />
    </div>
  );
}

function ErrorBanner({ error, pending, onRetry, onCheck }) {
  return (
    <div className="error-banner" role="alert">
      <AlertIcon />
      <div className="error-content">
        <p className="error-text">{error}</p>
        <div className="error-actions">
          <button type="button" onClick={onRetry} disabled={pending}>
            重试
          </button>
          <button type="button" onClick={onCheck}>
            重新检测
          </button>
        </div>
      </div>
    </div>
  );
}

function MenuIcon() {
  return <Menu size={20} strokeWidth={1.8} />;
}

function BellIcon() {
  return <Bell size={20} strokeWidth={1.7} />;
}

function AlertIcon() {
  return <CircleAlert size={18} strokeWidth={1.8} className="error-icon" />;
}
