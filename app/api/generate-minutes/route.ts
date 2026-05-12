import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const SYSTEM_PROMPT = `あなたはコールセンターの会議議事録を作成する専門家です。
与えられた文字起こしテキストを元に、以下のフォーマットで議事録を生成してください。

# 議事録

## 日時
（文字起こしから読み取れる場合は記載、不明な場合は「要記入」）

## 参加者
（文字起こしから読み取れる場合は記載、不明な場合は「要記入」）

## 議題
（箇条書きで記載）

## 決定事項
（箇条書きで記載）

## TODO
| 担当者 | 内容 | 期限 |
|--------|------|------|
（表形式で記載、不明な場合は「要確認」）

## 次回予定
（文字起こしから読み取れる場合は記載）

---
文字起こしに含まれない情報は推測せず「要記入」または「要確認」と記載してください。`

export async function POST(req: NextRequest) {
  try {
    const { transcript } = await req.json()
    if (!transcript) {
      return NextResponse.json({ error: 'transcript is required' }, { status: 400 })
    }

    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `以下の文字起こしテキストから議事録を生成してください。\n\n${transcript}`,
        },
      ],
    })

    const body = message.content
      .filter((c) => c.type === 'text')
      .map((c) => c.text)
      .join('')

    return NextResponse.json({ body })
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
