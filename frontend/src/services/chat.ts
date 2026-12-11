export const apiBaseUrl = ('http://localhost:8080')
  .replace(/\/$/, '')

function emitSseEvent(event: string, onChunk: (chunk: string) => void): string {
  const data = event
    .split(/\r?\n/)
    .filter((line) => line.startsWith('data:'))
    .map((line) => line.slice(5).replace(/^ /, ''))
    .join('\n')

  if (!data || data === '[DONE]') return ''
  onChunk(data)
  return data
}

async function readEventStream(
  body: ReadableStream<Uint8Array>,
  onChunk: (chunk: string) => void,
): Promise<string> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let answer = ''

  const consumeEvents = (final = false) => {
    const events = buffer.split(/\r?\n\r?\n/)
    const completeEvents = final ? events : events.slice(0, -1)
    buffer = final ? '' : (events.at(-1) ?? '')

    for (const event of completeEvents) {
      answer += emitSseEvent(event, onChunk)
    }
  }

  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      consumeEvents()
    }

    buffer += decoder.decode()
    consumeEvents(true)
  } catch {
    throw new Error(
      'The connection to GoodFood support was interrupted. Please try again.',
    )
  } finally {
    reader.releaseLock()
  }

  if (!answer.trim()) {
    throw new Error('GoodFood support returned an empty reply. Please try again.')
  }

  return answer
}

export async function sendChatMessage(
  message: string,
  onChunk: (chunk: string) => void,
): Promise<string> {
  let response: Response

  try {
    response = await fetch(`${apiBaseUrl}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
      },
      body: JSON.stringify(message),
    })
  } catch {
    throw new Error('We could not connect to GoodFood support. Please try again.')
  }

  if (!response.ok) {
    throw new Error(
      'GoodFood support could not process your message. Please try again.',
    )
  }

  if (!response.body) {
    throw new Error('GoodFood support did not return a readable message stream.')
  }

  return readEventStream(response.body, onChunk)
}
