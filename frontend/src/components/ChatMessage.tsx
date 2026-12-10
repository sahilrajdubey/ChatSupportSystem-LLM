import type { ChatMessage as ChatMessageData } from '../types/chat'
import Icon, { type IconName } from './Icon'

type ChatMessageProps = {
  message: ChatMessageData
  assistantName?: string
  assistantIcon?: IconName
}

function ChatMessage({
  message,
  assistantName = 'GoodFood support',
  assistantIcon = 'leaf',
}: ChatMessageProps) {
  const isAssistant = message.role === 'assistant'

  return (
    <article
      className={`message-row ${isAssistant ? 'message-row--assistant' : 'message-row--user'}`}
    >
      {isAssistant && (
        <span className="avatar avatar--assistant">
          <Icon name={assistantIcon} />
        </span>
      )}
      <div className="message-content">
        <div className="message-meta">
          <span className="message-meta__name">
            {isAssistant ? assistantName : 'You'}
          </span>
          <time className="message-meta__time">{message.time}</time>
        </div>
        <div className="message-bubble">{message.content}</div>
      </div>
      {!isAssistant && <span className="avatar avatar--user">GF</span>}
    </article>
  )
}

export default ChatMessage
