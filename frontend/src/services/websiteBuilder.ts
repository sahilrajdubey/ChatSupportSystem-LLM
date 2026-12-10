import { apiBaseUrl } from './chat'

export async function sendWebsiteCommand(command: string): Promise<string> {
  let response: Response

  try {
    response = await fetch(`${apiBaseUrl}/website`, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: command,
    })
  } catch {
    throw new Error(
      'We could not connect to the Website Builder. Check that the backend is running and try again.',
    )
  }

  if (!response.ok) {
    throw new Error(
      `The Website Builder could not process your command (HTTP ${response.status}). Please try again.`,
    )
  }

  const answer = await response.text()
  if (!answer.trim()) {
    throw new Error(
      'The Website Builder returned an empty response. Please try again.',
    )
  }

  return answer
}
