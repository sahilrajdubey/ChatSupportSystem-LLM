import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import ChatComposer from './components/ChatComposer'
import ChatMessage from './components/ChatMessage'
import ChatSidebar from './components/ChatSidebar'
import Icon from './components/Icon'
import WebsiteBuilderPage from './components/WebsiteBuilderPage'
import { sendChatMessage } from './services/chat'
import type { ChatMessage as ChatMessageData } from './types/chat'
import './App.css'

const suggestions = [
  'Where is my order?',
  'I need help with a refund',
  'I have a problem with my delivery',
  'What payment methods can I use?',
]

type AppPage = 'support' | 'website-builder'

function getPageFromPath(pathname: string): AppPage {
  return pathname === '/website-builder' ? 'website-builder' : 'support'
}

function createGreeting(): ChatMessageData {
  return {
    id: 'greeting',
    role: 'assistant',
    content:
      "Hi there! I'm your GoodFood support assistant. I can help with orders, delivery, payments, and more. What can I do for you today?",
    time: new Date().toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    }),
  }
}

function App() {
  const [page, setPage] = useState<AppPage>(() =>
    getPageFromPath(window.location.pathname),
  )
  const [websiteResetKey, setWebsiteResetKey] = useState(0)
  const [messages, setMessages] = useState<ChatMessageData[]>([createGreeting()])
  const [input, setInput] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const syncPage = () => setPage(getPageFromPath(window.location.pathname))
    window.addEventListener('popstate', syncPage)
    return () => window.removeEventListener('popstate', syncPage)
  }, [])

  const navigateTo = (nextPage: AppPage) => {
    const path = nextPage === 'website-builder' ? '/website-builder' : '/'
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path)
    }
    setPage(nextPage)
  }

  const scrollToLatest = () => {
    requestAnimationFrame(() =>
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }),
    )
  }

  const startNewChat = () => {
    setMessages([createGreeting()])
    setInput('')
    setError('')
  }

  const sendMessage = async (message: string) => {
    const trimmedMessage = message.trim()
    if (!trimmedMessage || isSending) return

    setError('')
    setInput('')
    setIsSending(true)
    const assistantMessageId = crypto.randomUUID()
    setMessages((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        role: 'user',
        content: trimmedMessage,
        time: new Date().toLocaleTimeString([], {
          hour: 'numeric',
          minute: '2-digit',
        }),
      },
      {
        id: assistantMessageId,
        role: 'assistant',
        content: '',
        time: new Date().toLocaleTimeString([], {
          hour: 'numeric',
          minute: '2-digit',
        }),
      },
    ])
    scrollToLatest()

    try {
      await sendChatMessage(trimmedMessage, (chunk) => {
        setMessages((current) =>
          current.map((chatMessage) =>
            chatMessage.id === assistantMessageId
              ? { ...chatMessage, content: chatMessage.content + chunk }
              : chatMessage,
          ),
        )
        scrollToLatest()
      })
    } catch (requestError) {
      setMessages((current) =>
        current.filter(
          (chatMessage) =>
            chatMessage.id !== assistantMessageId || chatMessage.content,
        ),
      )
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'We could not reach GoodFood support. Please try again.',
      )
    } finally {
      setIsSending(false)
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void sendMessage(input)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      void sendMessage(input)
    }
  }

  return (
    <div className="app-shell">
      <ChatSidebar
        activePage={page}
        isSending={isSending}
        onNavigate={navigateTo}
        onNewChat={
          page === 'support'
            ? startNewChat
            : () => setWebsiteResetKey((current) => current + 1)
        }
      />

      <main className="chat-layout" hidden={page !== 'support'}>
        <header className="chat-header">
          <div className="mobile-brand">
            <span className="brand-mark" aria-hidden="true">
              g
            </span>
            <span>goodfood</span>
          </div>
          <div className="chat-heading">
            <div className="chat-heading__title">Food &amp; order support</div>
            <div className="chat-heading__status">
              <span className="status-dot" />
              We&apos;re here to help
            </div>
          </div>
          <div className="header-help">
            <Icon name="help" />
            <span>Customer care</span>
          </div>
          <button
            className="mobile-page-link"
            onClick={() => navigateTo('website-builder')}
            type="button"
          >
            Website Builder
          </button>
        </header>

        <section className="conversation" aria-label="Chat conversation">
          <div className="conversation__inner">
            <div className="welcome">
              <div className="welcome__eyebrow">
                <Icon name="sparkle" />
                GOODFOOD CUSTOMER CARE
              </div>
              <h1>Good food starts with good support.</h1>
              <p>
                Tell us what you need and we&apos;ll find the right way to help.
              </p>
              {messages.length === 1 && (
                <div className="suggestions" aria-label="Suggested questions">
                  {suggestions.map((suggestion) => (
                    <button
                      className="suggestion"
                      key={suggestion}
                      onClick={() => void sendMessage(suggestion)}
                      type="button"
                    >
                      {suggestion}
                      <Icon name="arrow" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="message-list" aria-live="polite">
              <div className="date-divider">
                <span>TODAY</span>
              </div>
              {messages
                .filter((message) => message.role === 'user' || message.content.trim())
                .map((message) => (
                <ChatMessage key={message.id} message={message} />
                ))}
              {isSending && (
                <div className="typing-indicator" aria-label="GoodFood is replying">
                  <span className="avatar avatar--assistant">
                    <Icon name="leaf" />
                  </span>
                  <div className="typing-indicator__dots">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>
        </section>

        <footer className="composer-area">
          <div className="composer-area__inner">
            {error && (
              <div className="error-message" role="alert">
                <span>{error}</span>
                <button onClick={() => setError('')} type="button">
                  Dismiss
                </button>
              </div>
            )}
            <ChatComposer
              input={input}
              isSending={isSending}
              onChange={setInput}
              onKeyDown={handleKeyDown}
              onSubmit={handleSubmit}
            />
            <p className="composer-note">
              GoodFood support is here for you. Please don&apos;t share passwords
              or verification codes.
            </p>
          </div>
        </footer>
      </main>
      <WebsiteBuilderPage
        hidden={page !== 'website-builder'}
        key={websiteResetKey}
        onNavigate={navigateTo}
      />
    </div>
  )
}

export default App
