import Anthropic from '@anthropic-ai/sdk'
import { NextRequest } from 'next/server'
import { createApiClient } from '@/lib/supabase/server'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const MAX_SITUATION_LENGTH = 1000
const MAX_DRAFT_LENGTH = 3000

export type EmailMode = '丁寧文' | '謝罪文' | '添削'

const SYSTEM_PROMPT = `あなたはコールセンターのベテランオペレーターです。
顧客へのメール文を作成・添削するプロフェッショナルとして、
丁寧かつ簡潔で信頼感のある日本語のメールを書いてください。

出力はメール本文のみを返してください。
件名・宛先・署名などの指示がない場合は含めず、本文のみを書いてください。
マークダウン記法は使わず、プレーンテキストで出力してください。`

function buildUserPrompt(mode: EmailMode, situation: string, draft?: string): string {
  switch (mode) {
    case '丁寧文':
      return `以下の状況に対応する、顧客への丁寧なメール文を作成してください。

【状況・内容】
${situation}`

    case '謝罪文':
      return `以下の状況に対するお客様への謝罪メール文を作成してください。
誠実で、問題を認め、再発防止の姿勢が伝わる文章にしてください。

【状況・内容】
${situation}`

    case '添削':
      return `以下のメール文を添削してください。
より丁寧で自然な表現に修正し、修正後の完成版のみを返してください。
なお添削のポイントがあれば末尾に「【添削ポイント】」として簡潔にまとめてください。

【添削対象のメール文】
${draft ?? ''}

【追加の指示・状況（任意）】
${situation}`
  }
}

function json400(message: string) {
  return new Response(JSON.stringify({ error: message }), {
    status: 400,
    headers: { 'Content-Type': 'application/json' },
  })
}

export async function POST(req: NextRequest) {
  // ① 認証チェック
  const supabase = await createApiClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    return new Response(JSON.stringify({ error: '認証が必要です' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const { mode, situation, draft } = await req.json() as {
    mode: EmailMode
    situation: string
    draft?: string
  }

  // ② 入力値バリデーション
  if (!situation && mode !== '添削') return json400('状況・内容を入力してください')
  if (mode === '添削' && !draft)     return json400('添削するメール文を入力してください')

  const VALID_MODES: EmailMode[] = ['丁寧文', '謝罪文', '添削']
  if (!VALID_MODES.includes(mode))   return json400('不正なモードです')

  if (situation && situation.length > MAX_SITUATION_LENGTH)
    return json400(`状況・内容は${MAX_SITUATION_LENGTH}文字以内で入力してください`)

  if (draft && draft.length > MAX_DRAFT_LENGTH)
    return json400(`添削対象のメール文は${MAX_DRAFT_LENGTH}文字以内で入力してください`)

  const stream = client.messages.stream({
    model: 'claude-sonnet-4-6',
    max_tokens: 2048,
    system: SYSTEM_PROMPT,
    messages: [
      { role: 'user', content: buildUserPrompt(mode, situation, draft) },
    ],
  })

  const encoder = new TextEncoder()

  const readable = new ReadableStream({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (
            event.type === 'content_block_delta' &&
            event.delta.type === 'text_delta'
          ) {
            controller.enqueue(encoder.encode(event.delta.text))
          }
        }
      } catch (err) {
        controller.error(err)
      } finally {
        controller.close()
      }
    },
  })

  return new Response(readable, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Transfer-Encoding': 'chunked',
      'Cache-Control': 'no-cache',
    },
  })
}
