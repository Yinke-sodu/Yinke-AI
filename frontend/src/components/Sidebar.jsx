import { useEffect, useState } from 'react';
import {
  PanelLeft,
  PanelLeftClose,
  PanelLeftOpen,
  MessageSquarePlus,
  ChevronRight,
  Trash2,
  Settings,
} from 'lucide-react';
import assistantIcon from '../assets/nav-assistant.png';
import scheduleIcon from '../assets/nav-schedule.png';
import knowledgeIcon from '../assets/nav-knowledge.png';

export default function Sidebar({
  open,
  conversations,
  activeId,
  page,
  onNewChat,
  onSelect,
  onDelete,
  onClearGroup,
  onOpenAssistant,
  onOpenKnowledge,
  onOpenSchedule,
  onOpenSettings,
  onClose,
}) {
  const items = [...conversations]
    .filter((item) => !item.assistant)
    .sort((a, b) => b.updatedAt - a.updatedAt);

  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem('geak-sidebar-collapsed') === '1',
  );
  const [isNarrow, setIsNarrow] = useState(
    () => window.matchMedia('(max-width: 900px)').matches,
  );

  useEffect(() => {
    const query = window.matchMedia('(max-width: 900px)');
    const handle = (event) => setIsNarrow(event.matches);
    query.addEventListener('change', handle);
    return () => query.removeEventListener('change', handle);
  }, []);

  useEffect(() => {
    localStorage.setItem('geak-sidebar-collapsed', collapsed ? '1' : '0');
  }, [collapsed]);

  const isCollapsed = collapsed && !isNarrow;

  return (
    <aside
      className={`sidebar ${open ? 'sidebar-open' : ''} ${isCollapsed ? 'sidebar-collapsed' : ''}`}
    >
      <div className="sidebar-brand">
        <div className="brand">
          <img className="brand-logo" src="/assets/logo.png" alt="GEAK AI" />
          <span className="brand-name">GEAK AI</span>
        </div>
        <button
          type="button"
          className="icon-button sidebar-toggle"
          aria-label={collapsed ? '展开侧边栏' : '折叠侧边栏'}
          title={collapsed ? '展开侧边栏' : '折叠侧边栏'}
          onClick={() => setCollapsed((prev) => !prev)}
        >
          {isCollapsed ? (
            <PanelLeftOpen size={16} strokeWidth={1.7} />
          ) : (
            <PanelLeftClose size={16} strokeWidth={1.7} />
          )}
        </button>
        <button
          type="button"
          className="icon-button sidebar-close"
          aria-label="收起侧边栏"
          onClick={onClose}
        >
          <PanelLeftIcon />
        </button>
      </div>

      <div className="new-chat-wrap">
        <button type="button" className="new-chat-button" onClick={onNewChat}>
          <MessageSquarePlus size={16} strokeWidth={1.5} />
          <span>新对话</span>
        </button>
      </div>

      <nav className="side-nav">
        <button
          type="button"
          className={`side-nav-item ${page === 'assistant' ? 'active' : ''}`}
          onClick={onOpenAssistant}
        >
          <img className="side-nav-icon" src={assistantIcon} alt="" />
          <span>个人助手</span>
          <ChevronRight size={15} strokeWidth={1.5} />
        </button>
        <button
          type="button"
          className={`side-nav-item ${page === 'schedule' ? 'active' : ''}`}
          onClick={onOpenSchedule}
        >
          <img className="side-nav-icon" src={scheduleIcon} alt="" />
          <span>定时任务</span>
          <ChevronRight size={15} strokeWidth={1.5} />
        </button>
        <button
          type="button"
          className={`side-nav-item ${page === 'kb' ? 'active' : ''}`}
          onClick={onOpenKnowledge}
        >
          <img className="side-nav-icon" src={knowledgeIcon} alt="" />
          <span>知识库</span>
          <ChevronRight size={15} strokeWidth={1.5} />
        </button>
      </nav>

      <div className="side-sections">
        {items.length > 0 && (
          <section className="side-group">
            <div className="group-header">
              <span className="group-title">对话</span>
              <button
                type="button"
                className="group-clear"
                aria-label="全部清除对话"
                onClick={() => onClearGroup('chat')}
              >
                <Trash2 size={16} strokeWidth={1.3} />
                <span className="group-clear-tooltip" role="tooltip">全部清除</span>
              </button>
            </div>

            <nav className="conversation-list">
              {items.map((conversation) => (
                <div
                  key={conversation.id}
                  className={`conversation-item ${
                    conversation.id === activeId &&
                    (conversation.kb ? page === 'kb' : page === 'chat')
                      ? 'active'
                      : ''
                  }`}
                >
                  <button
                    type="button"
                    className="conversation-button"
                    onClick={() => onSelect(conversation.id)}
                  >
                    <img
                      className="conversation-avatar"
                      src={conversation.assistant?.icon || '/assets/conversation-avatar.png'}
                      alt=""
                      style={{ background: conversation.assistant?.iconBg || '#d5d7ef' }}
                    />
                    <span className="conversation-title">{conversation.title}</span>
                  </button>
                  <button
                    type="button"
                    className="conversation-delete"
                    aria-label={`删除对话：${conversation.title}`}
                    onClick={() => onDelete(conversation.id)}
                  >
                    <Trash2 size={16} strokeWidth={1.3} />
                  </button>
                </div>
              ))}
            </nav>
          </section>
        )}
      </div>

      <div className="sidebar-foot">
        <span className="sidebar-divider" />
        <button type="button" className="settings-row" onClick={onOpenSettings}>
          <Settings size={16} strokeWidth={1.6} />
          <span>设置</span>
          <ChevronRight size={15} strokeWidth={1.5} />
        </button>
      </div>
    </aside>
  );
}

function PanelLeftIcon() {
  return <PanelLeft size={18} strokeWidth={1.7} />;
}
