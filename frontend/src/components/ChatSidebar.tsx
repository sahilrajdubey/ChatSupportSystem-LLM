import Icon from './Icon'

type ChatSidebarProps = {
  activePage: 'support' | 'website-builder'
  isSending: boolean
  onNavigate: (page: 'support' | 'website-builder') => void
  onNewChat: () => void
}

function ChatSidebar({ activePage, isSending, onNavigate, onNewChat }: ChatSidebarProps) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true">
          g
        </span>
        <span>goodfood</span>
      </div>

      <button
        className="new-chat"
        disabled={isSending}
        onClick={onNewChat}
        type="button"
      >
        <Icon name="plus" />
        {activePage === 'support' ? 'Start a conversation' : 'New website project'}
      </button>

      <div className="sidebar-section">
        <p className="sidebar-label">Workspace</p>
        <button
          aria-current={activePage === 'support' ? 'page' : undefined}
          className={`sidebar-item sidebar-nav-button ${activePage === 'support' ? 'sidebar-item--active' : ''}`}
          onClick={() => onNavigate('support')}
          type="button"
        >
          <Icon name="message" />
          <span>Customer support</span>
        </button>
        <button
          aria-current={activePage === 'website-builder' ? 'page' : undefined}
          className={`sidebar-item sidebar-nav-button ${activePage === 'website-builder' ? 'sidebar-item--active' : ''}`}
          onClick={() => onNavigate('website-builder')}
          type="button"
        >
          <Icon name="code" />
          <span>Website Builder</span>
        </button>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-label">Recent</p>
        <div className="sidebar-item">
          <Icon name="clock" />
          <span>Food &amp; order support</span>
        </div>
      </div>

      <div className="sidebar-spacer" />

      <div className="support-card">
        <div className="support-card__icon">
          <Icon name="leaf" />
        </div>
        <h2>Here for the good stuff</h2>
        <p>Our team is here to make your GoodFood experience better.</p>
      </div>

      <div className="sidebar-footer">
        <span className="sidebar-footer__avatar">GF</span>
        <span>GoodFood customer</span>
      </div>
    </aside>
  )
}

export default ChatSidebar
