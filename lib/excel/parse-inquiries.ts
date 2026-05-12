import * as XLSX from 'xlsx'

export type InquiryRow = {
  no: number
  date: string | null
  customer_id: string | null
  category: string | null
  content: string | null
  answer: string | null
  status: string | null
  assignee: string | null
  completed_at: string | null
}

/** Excel シリアル値 or Date を YYYY-MM-DD 文字列に変換 */
function toDateString(value: unknown): string | null {
  if (value == null || value === '') return null

  // Date オブジェクト
  if (value instanceof Date) {
    const y = value.getFullYear()
    const m = String(value.getMonth() + 1).padStart(2, '0')
    const d = String(value.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
  }

  // 数値シリアル値（Excel の日付シリアル）
  if (typeof value === 'number') {
    const date = XLSX.SSF.parse_date_code(value)
    if (date) {
      const y = date.y
      const m = String(date.m).padStart(2, '0')
      const d = String(date.d).padStart(2, '0')
      return `${y}-${m}-${d}`
    }
    return null
  }

  // 文字列はそのまま返す
  if (typeof value === 'string' && value.trim() !== '') {
    return value.trim()
  }

  return null
}

/** カラムマッピング: Excelヘッダー名 → InquiryRow フィールド名 */
const HEADER_MAP: Record<string, keyof InquiryRow> = {
  'No': 'no',
  '日付': 'date',
  '顧客ID': 'customer_id',
  'カテゴリ': 'category',
  '問い合わせ内容': 'content',
  '回答': 'answer',
  'ステータス': 'status',
  '担当者': 'assignee',
  '完了日': 'completed_at',
}

export function parseInquiries(file: File): Promise<InquiryRow[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const buffer = e.target?.result
        if (!buffer || !(buffer instanceof ArrayBuffer)) {
          reject(new Error('ファイルの読み込みに失敗しました。ファイルが正しいか確認してください'))
          return
        }

        const workbook = XLSX.read(new Uint8Array(buffer), { type: 'array', cellDates: true })

        // 「問い合わせ」シートを取得
        const sheetName = '問い合わせ'
        if (!workbook.SheetNames.includes(sheetName)) {
          reject(new Error('「問い合わせ」シートが見つかりません。ファイルを確認してください'))
          return
        }

        const sheet = workbook.Sheets[sheetName]

        // ヘッダー行を含む全行を配列で取得
        const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1 })

        if (rows.length === 0) {
          reject(new Error('シートにデータがありません。ファイルを確認してください'))
          return
        }

        // 1行目をヘッダーとして列インデックスをマッピング
        const headerRow = rows[0] as unknown[]
        const colIndexMap: Partial<Record<keyof InquiryRow, number>> = {}

        headerRow.forEach((cell, idx) => {
          const cellStr = String(cell ?? '').trim()
          const field = HEADER_MAP[cellStr]
          if (field) {
            colIndexMap[field] = idx
          }
        })

        // No 列が必須
        if (colIndexMap.no == null) {
          reject(new Error('No列が見つかりません。ヘッダー行を確認してください'))
          return
        }

        const inquiryRows: InquiryRow[] = []

        // 2行目以降をパース（ヘッダー行スキップ）
        for (let i = 1; i < rows.length; i++) {
          const row = rows[i] as unknown[]

          const noValue = row[colIndexMap.no!]
          // no が空の行はスキップ
          if (noValue == null || noValue === '') continue

          const no = typeof noValue === 'number' ? noValue : Number(noValue)
          if (isNaN(no)) continue

          const getString = (field: keyof InquiryRow): string | null => {
            const idx = colIndexMap[field]
            if (idx == null) return null
            const val = row[idx]
            if (val == null || val === '') return null
            return String(val).trim() || null
          }

          const getDate = (field: keyof InquiryRow): string | null => {
            const idx = colIndexMap[field]
            if (idx == null) return null
            return toDateString(row[idx])
          }

          inquiryRows.push({
            no,
            date: getDate('date'),
            customer_id: getString('customer_id'),
            category: getString('category'),
            content: getString('content'),
            answer: getString('answer'),
            status: getString('status'),
            assignee: getString('assignee'),
            completed_at: getDate('completed_at'),
          })
        }

        resolve(inquiryRows)
      } catch (err) {
        reject(new Error('Excelファイルの解析に失敗しました。ファイル形式を確認してください'))
      }
    }

    reader.onerror = () => {
      reject(new Error('ファイルの読み込みに失敗しました。ファイルが破損していないか確認してください'))
    }

    reader.readAsArrayBuffer(file)
  })
}
