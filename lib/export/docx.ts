import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
} from 'docx'

/**
 * Markdown テキストを docx の Paragraph 配列に変換する
 * 対応記法: # / ## / ### 見出し、- / * リスト、空行
 */
function markdownToParagraphs(text: string): Paragraph[] {
  const lines = text.split('\n')
  const paragraphs: Paragraph[] = []

  for (const raw of lines) {
    const line = raw.trimEnd()

    // h1
    if (/^# /.test(line)) {
      paragraphs.push(
        new Paragraph({
          text: line.replace(/^# /, ''),
          heading: HeadingLevel.HEADING_1,
        }),
      )
      continue
    }

    // h2
    if (/^## /.test(line)) {
      paragraphs.push(
        new Paragraph({
          text: line.replace(/^## /, ''),
          heading: HeadingLevel.HEADING_2,
        }),
      )
      continue
    }

    // h3
    if (/^### /.test(line)) {
      paragraphs.push(
        new Paragraph({
          text: line.replace(/^### /, ''),
          heading: HeadingLevel.HEADING_3,
        }),
      )
      continue
    }

    // テーブル区切り行はスキップ
    if (/^\|[-| ]+\|$/.test(line)) {
      continue
    }

    // テーブル行（| で始まる）→ タブ区切りで平文化
    if (/^\|/.test(line)) {
      const cells = line
        .split('|')
        .map((c) => c.trim())
        .filter(Boolean)
        .join('  ')
      paragraphs.push(new Paragraph({ children: [new TextRun(cells)] }))
      continue
    }

    // リスト行（- / * / • で始まる）
    if (/^[-*•] /.test(line)) {
      paragraphs.push(
        new Paragraph({
          bullet: { level: 0 },
          children: [new TextRun(line.replace(/^[-*•] /, ''))],
        }),
      )
      continue
    }

    // 空行
    if (line === '') {
      paragraphs.push(new Paragraph({}))
      continue
    }

    // 通常テキスト
    paragraphs.push(new Paragraph({ children: [new TextRun(line)] }))
  }

  return paragraphs
}

/**
 * 議事録を .docx としてダウンロードする
 * @param title タイトル（ファイル名にも使用）
 * @param body  Markdown 形式の議事録本文
 */
export async function exportToDocx(title: string, body: string): Promise<void> {
  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            text: title,
            heading: HeadingLevel.TITLE,
            alignment: AlignmentType.CENTER,
          }),
          new Paragraph({}),
          ...markdownToParagraphs(body),
        ],
      },
    ],
  })

  const blob = await Packer.toBlob(doc)
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${title}.docx`
  a.click()
  URL.revokeObjectURL(url)
}
