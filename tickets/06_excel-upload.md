# #06 Excel アップロード & DB 保存

## 概要
`問い合わせ管理.xlsx` をドロップ or 選択でアップロードし、SheetJS でクライアントサイドパース後、
`inquiries` テーブルに upsert 保存する。

---

## 対象ファイル

| ファイル | 作業内容 |
|---------|---------|
| `app/(dashboard)/inquiries/page.tsx` | アップロードエリア + ダッシュボード配置（#07 と同ページ） |
| `components/features/inquiries/upload-zone.tsx` | Excel アップロード UI |
| `lib/excel/parse-inquiries.ts` | SheetJS によるパース・列マッピングロジック |
| `lib/supabase/inquiries.ts` | `inquiries` テーブルへの upsert 関数 |

---

## 実装仕様

### `lib/excel/parse-inquiries.ts`

```ts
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

export function parseInquiries(file: File): Promise<InquiryRow[]>
```

1. `FileReader` で `ArrayBuffer` を読み込む
2. SheetJS の `XLSX.read()` でワークブック取得
3. `問い合わせ` シートを取得（見つからない場合は日本語エラー: 「「問い合わせ」シートが見つかりません」）
4. `sheet_to_json` でヘッダー行を自動検出して行データを取得
5. カラムマッピング：`No` → `no`、`日付` → `date`、… （必須カラムが存在しない場合は日本語エラー）
6. 日付型は `YYYY-MM-DD` 文字列に正規化

### `lib/supabase/inquiries.ts`

```ts
export async function upsertInquiries(rows: InquiryRow[]): Promise<void>
```

- `supabase.from('inquiries').upsert(rows, { onConflict: 'no' })` で同一 No は上書き
- バッチサイズ: 500 件ずつ分割して送信（大量データ対策）

### UploadZone コンポーネント

- `<FileDropzone accept=".xlsx" onFileSelect={handleFile} />` を使用（#02 の共通コンポーネント）
- アップロード後の流れ：
  1. Spinner 表示 + 「Excelを解析中...」テキスト
  2. パース完了 → 「Supabaseに保存中...」テキスト
  3. upsert 完了 → Toast「✓ XX件のデータを保存しました」→ ダッシュボードデータ再取得
  4. エラー時 → Toast エラー（日本語メッセージ）

---

## エラーハンドリング

| 状況 | 表示メッセージ |
|------|--------------|
| 「問い合わせ」シートが見つからない | 「「問い合わせ」シートが見つかりません。ファイルを確認してください」 |
| 必須カラム（カテゴリ等）が欠損 | 「カテゴリ列が見つかりません。ヘッダー行を確認してください」 |
| Supabase upsert 失敗 | 「データの保存に失敗しました。ネットワーク接続を確認してください」 |
| xlsx 以外のファイル | 「.xlsx ファイルを選択してください」 |

---

## 受け入れ条件

- [〇] `.xlsx` ファイルをドロップまたはクリック選択でアップロードできる
- [〇] `問い合わせ` シートの 9 カラムが正しくパースされ `inquiries` テーブルに保存される
- [〇] 同一 No のデータは上書き更新される（重複登録なし）
- [〇] 処理中はスピナーと進捗テキストが表示される
- [〇] 完了・エラー時にトースト通知が表示される
- [〇] エラーメッセージが日本語で原因と対処法を示している

---

## 依存関係

- **前提**: #01、#02、#03、#05 完了
- **後続**: #07（集計ダッシュボード）はこのチケットで保存したデータを使用
