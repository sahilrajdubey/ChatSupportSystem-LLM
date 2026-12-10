export const apiBaseUrl = ('http://localhost:8080')
  .replace(/\/$/, '')

export async function sendChatMessage(message: string): Promise<string> {
  let response: Response

  try {
    response = await fetch(`${apiBaseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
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

  const answer = await response.text()
  if (!answer.trim()) {
    throw new Error('GoodFood support returned an empty reply. Please try again.')
  }

  return answer
}
