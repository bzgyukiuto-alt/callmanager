export async function generateMinutes(transcript: string): Promise<string> {
  const res = await fetch('/api/generate-minutes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transcript }),
  })

  const data = await res.json()

  if (!res.ok) {
    throw new Error(`議事録の生成に失敗しました: ${data.error ?? res.statusText}`)
  }

  if (!data.body) {
    throw new Error('議事録の生成に失敗しました')
  }

  return data.body as string
}
