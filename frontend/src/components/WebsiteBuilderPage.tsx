import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import ChatComposer from './ChatComposer'
import ChatMessage from './ChatMessage'
import Icon from './Icon'
import type { ChatMessage as ChatMessageData } from '../types/chat'
import { sendWebsiteCommand } from '../services/websiteBuilder'

type WebsiteBuilderPageProps = {
  hidden: boolean
  onNavigate: (page: 'support' | 'website-builder') => void
}

type WebsiteMessage = ChatMessageData & { responseReceived?: boolean }

const suggestions = [
  'Create a responsive portfolio website for a product designer.',
  'Build a landing page for a neighborhood coffee shop.',
  'Make a simple event page with a schedule and registration details.',
]

function currentTime() {
  return new Date().toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  })
}

function createGreeting(): WebsiteMessage {
  return {
    id: 'website-builder-greeting',
    role: 'assistant',
    content:
      'Describe the website you want to create. I can build a static project with HTML, CSS, and JavaScript, then tell you which files were written.',
    time: currentTime(),
  }
}

function WebsiteBuilderPage({ hidden, onNavigate }: WebsiteBuilderPageProps) {
  const [messages, setMessages] = useState<WebsiteMessage[]>([createGreeting()])
  const [input, setInput] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToLatest = () => {
    requestAnimationFrame(() =>
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }),
    )
  }

  const sendCommand = async (command: string) => {
    const trimmedCommand = command.trim()
    if (!trimmedCommand || isSending) return

    setError('')
    setInput('')
    setIsSending(true)
    setMessages((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        role: 'user',
        content: trimmedCommand,
        time: currentTime(),
      },
    ])
    scrollToLatest()

    try {
      const reply = await sendWebsiteCommand(trimmedCommand)
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: reply,
          time: currentTime(),
          responseReceived: true,
        },
      ])
      scrollToLatest()
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'We could not generate a response. Please try again.',
      )
    } finally {
      setIsSending(false)
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void sendCommand(input)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      void sendCommand(input)
    }
  }

  return (
    <main className="chat-layout website-builder-layout" hidden={hidden}>
      <header className="chat-header">
        <div className="mobile-brand">
          <span className="brand-mark" aria-hidden="true">g</span>
          <span>goodfood</span>
        </div>
        <div className="chat-heading">
          <div className="chat-heading__title">Website Builder</div>
          <div className="chat-heading__status">
            <span className="status-dot" />
            Describe it. Build it.
          </div>
        </div>
        <button
          className="mobile-page-link"
          onClick={() => onNavigate('support')}
          type="button"
        >
          Customer support
        </button>
      </header>

      <section className="conversation" aria-label="Website Builder conversation">
        <div className="conversation__inner">
          <div className="welcome">
            <div className="welcome__eyebrow">
              <Icon name="code" />
              GOODFOOD WEBSITE BUILDER
            </div>
            <h1>What should we build?</h1>
            <p>
              Share a prompt and the builder will create a static website project
              in the backend workspace.
            </p>
            {messages.length === 1 && (
              <div className="suggestions" aria-label="Suggested website prompts">
                {suggestions.map((suggestion) => (
                  <button
                    className="suggestion"
                    key={suggestion}
                    onClick={() => void sendCommand(suggestion)}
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
            <div className="date-divider"><span>TODAY</span></div>
            {messages.map((message) => (
              <div className="website-message" key={message.id}>
                <ChatMessage
                  assistantIcon="code"
                  assistantName="Website Builder"
                  message={message}
                />
                {message.responseReceived && (
                  <div className="website-response-status" role="status">
                    <span className="website-response-status__dot" />
                    Backend response received
                  </div>
                )}
              </div>
            ))}
            {isSending && (
              <div className="typing-indicator" aria-label="Generating website">
                <span className="avatar avatar--assistant"><Icon name="code" /></span>
                <div className="typing-indicator__dots"><span /><span /><span /></div>
                <span className="website-loading-label">Generating response…</span>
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
              <button onClick={() => setError('')} type="button">Dismiss</button>
            </div>
          )}
          <ChatComposer
            input={input}
            isSending={isSending}
            onChange={setInput}
            onKeyDown={handleKeyDown}
            onSubmit={handleSubmit}
            placeholder="Describe the website you want to create..."
          />
          <p className="composer-note">
            A completed response confirms the backend replied; review files in
            its <code>generated-sites/</code> workspace.
          </p>
        </div>
      </footer>
    </main>
  )
}

export default WebsiteBuilderPage
