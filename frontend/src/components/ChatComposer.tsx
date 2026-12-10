import type {
  FormEvent,
  KeyboardEvent,
  ChangeEvent,
} from 'react'
import Icon from './Icon'

type ChatComposerProps = {
  input: string
  isSending: boolean
  onChange: (value: string) => void
  onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  placeholder?: string
}

function ChatComposer({
  input,
  isSending,
  onChange,
  onKeyDown,
  onSubmit,
  placeholder = 'Write a message...',
}: ChatComposerProps) {
  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    onChange(event.target.value)
  }

  return (
    <form className="chat-composer" onSubmit={onSubmit}>
      <textarea
        aria-label="Write your message"
        onChange={handleChange}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        rows={1}
        value={input}
      />
      <button
        aria-label="Send message"
        className="send-button"
        disabled={!input.trim() || isSending}
        type="submit"
      >
        <Icon name="send" />
      </button>
    </form>
  )
}

export default ChatComposer
