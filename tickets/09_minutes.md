# #09 議事録生成・編集・保存・一覧（Claude API）

## 概要
文字起こしテキストを Claude API に送信して議事録を自動生成し、
Supabase に保存・編集・Word 出力できる機能と、過去議事録の一覧・検索を実装する。

---

## 対象ファイル

| ファイル | 作業内容 |
|---------|---------|
| `app/(dashboard)/minutes/page.tsx` | 議事録ページ全体（#08 と同ページ） |
| `components/features/minutes/minutes-editor.tsx` | 議事録生成・編集フォーム |
| `components/features/minutes/minutes-list.tsx` | 過去議事録一覧・検索 |
| `lib/api/generate-minutes.ts` | Edge Function 呼び出し関数 |
| `lib/supabase/minutes.ts` | `minutes` テーブルの CRUD 関数 |
| `lib/export/docx.ts` | `.docx` ファイル出力（docx ライブラリ使用） |
| `supabase/functions/generate-minutes/index.ts` | Claude API 呼び出し（#03 の雛形を完成させる） |

---

## 実装仕様

### Edge Function `generate-minutes`

```ts
// リクエスト: POST { transcript: string }
// システムプロンプト（固定）:
//   あなたはコールセンターの会議を記録する書記です。
//   以下の文字起こしを元に、下記フォーマットで議事録を作成してください。
//   フォーマット:
//     ## 日時
//     ## 参加者
//     ## 議題
//     ## 決定事項
//     ## TODO（担当者・期限）
//     ## 次回予定
// レスポンス: { body: string }
```

- モデル: `claude-opus-4-6`（最新の高品質モデルを使用）
- max_tokens: 4096

### MinutesEditor コンポーネント

```tsx
// props
transcript: string
audioPath: string
meetingDate: string
onSaved: (id: string) => void  // 保存後に一覧を更新

// 内部状態
type Status = 'idle' | 'generating' | 'editing' | 'saving'
```

1. **生成フェーズ**
   - 「議事録を生成」ボタン → Edge Function 呼び出し
   - 生成中: Spinner + 「議事録を生成中...」
2. **編集フェーズ**
   - 生成完了後、`<textarea>` で本文を編集可能
   - タイトル入力フィールド（デフォルト: `{meetingDate} MTG 議事録`）
3. **保存**
   - 「保存」ボタン → `minutes` テーブルに upsert
   - 保存完了 → Toast「議事録を保存しました」+ 一覧を再取得
4. **Word 出力**
   - 「Word でダウンロード」ボタン → `lib/export/docx.ts` 経由で `.docx` 生成・DL
   - ファイル名: `{title}.docx`

### `lib/supabase/minutes.ts`

```ts
export async function fetchMinutes(): Promise<MinuteRow[]>         // 日付降順
export async function saveMinute(data: MinuteInsert): Promise<MinuteRow>
export async function updateMinute(id: string, data: Partial<MinuteInsert>): Promise<void>
export async function fetchMinuteById(id: string): Promise<MinuteRow>
```

### MinutesList コンポーネント

- `minutes` テーブルから一覧取得（日付降順）
- フィルター：タイトル検索（テキスト入力）、日付フィルター（日付入力）
- 各行クリック → MinutesEditor にデータを読み込み（編集モード）
- テーブルカラム：タイトル・MTG 日付・作成日時・操作（編集・削除）

### `lib/export/docx.ts`

```ts
// `docx` npm パッケージを使用
export function exportToDocx(title: string, body: string): void
// Markdown の見出し（##）を docx の Heading スタイルに変換
```

---

## ページレイアウト

```
[ AudioUploadZone（#08） ]
[ MinutesEditor（生成 → 編集 → 保存） ]

[ MinutesList（過去議事録一覧・フィルター） ]
```

---

## 受け入れ条件

- [〇] 文字起こしテキストから Claude API 経由で議事録が生成される
- [〇] 生成された議事録がブラウザ上で編集できる
- [〇] 「保存」で `minutes` テーブルにデータが保存される
- [〇] 「Word でダウンロード」で `.docx` ファイルがダウンロードされる
- [〇] 過去議事録一覧がタイトル・日付でフィルター検索できる
- [〇] 過去議事録の行クリックでエディタに内容が読み込まれ編集できる

---

## 依存関係

- **前提**: #01、#02、#03、#05、#08 完了
