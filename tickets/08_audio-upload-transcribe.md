# #08 音声アップロード & 文字起こし（Whisper API）

## 概要
MTG の音声ファイル（MP3/M4A）を Supabase Storage にアップロードし、
Edge Function 経由で Whisper API を呼び出して文字起こしテキストを取得する。

---

## 対象ファイル

| ファイル | 作業内容 |
|---------|---------|
| `app/(dashboard)/minutes/page.tsx` | 議事録ページ（#09 と同ページ） |
| `components/features/minutes/audio-upload-zone.tsx` | 音声ファイルアップロード UI |
| `components/features/minutes/transcribe-status.tsx` | 文字起こし進捗表示 |
| `lib/supabase/storage.ts` | Supabase Storage へのアップロード関数 |
| `lib/api/transcribe.ts` | Edge Function 呼び出し関数 |
| `supabase/functions/transcribe/index.ts` | Whisper API 呼び出し（#03 の雛形を完成させる） |

---

## 実装仕様

### 音声アップロードフロー

```
1. ユーザーが MP3/M4A をドロップ or 選択
2. ファイルを Supabase Storage `audio/{meeting_date}_{filename}` にアップロード
3. アップロード完了後、Edge Function `transcribe` を呼び出す
4. 文字起こし完了後、テキストをステート（親コンポーネント）に渡す
5. 次ステップ（#09 議事録生成）に引き渡す
```

### `lib/supabase/storage.ts`

```ts
export async function uploadAudioFile(
  file: File,
  meetingDate: string  // 'YYYY-MM-DD'
): Promise<{ path: string }>
```

- パス形式: `audio/{meetingDate}_{timestamp}_{filename}`
- ファイルサイズ上限: 25MB（Whisper API の制限）超過時は日本語エラー

### Edge Function `supabase/functions/transcribe/index.ts`

```ts
// リクエスト: POST { audio_path: string }
// 1. supabase.storage.from('callcenter-files').createSignedUrl(audio_path, 300)
// 2. 署名付き URL から音声データを fetch
// 3. FormData に audio Blob + model='whisper-1' + language='ja' をセット
// 4. OpenAI /v1/audio/transcriptions に POST
// 5. レスポンス: { transcript: string }
```

### TranscribeStatus コンポーネント

- ProgressBar + テキスト表示
- 状態遷移：
  - `idle` → 何も表示しない
  - `uploading` → 「音声をアップロード中...」+ ProgressBar（擬似進捗）
  - `transcribing` → 「音声を解析中... 約30秒かかります」+ ProgressBar（アニメーション）
  - `done` → Toast「文字起こしが完了しました」
  - `error` → Toast エラー（日本語メッセージ）

### AudioUploadZone コンポーネント

```tsx
// props
onTranscribeComplete: (transcript: string, audioPath: string) => void

// 内部状態
type Status = 'idle' | 'uploading' | 'transcribing' | 'done' | 'error'
```

- `<FileDropzone accept=".mp3,.m4a" />` を使用
- MTG 日付入力フィールドを配置（ファイル名のプレフィックスおよび `meeting_date` として使用）

---

## エラーハンドリング

| 状況 | 表示メッセージ |
|------|--------------|
| 対応外フォーマット | 「MP3 または M4A ファイルを選択してください」 |
| 25MB 超過 | 「ファイルサイズが上限（25MB）を超えています」 |
| Storage アップロード失敗 | 「音声ファイルのアップロードに失敗しました」 |
| Whisper API エラー | 「文字起こしに失敗しました。しばらく待ってから再試行してください」 |

---

## 受け入れ条件

- [〇] MP3/M4A ファイルがドロップまたは選択でアップロードできる
- [〇] ファイルが Supabase Storage `audio/` フォルダに保存される
- [〇] Edge Function 経由で Whisper API が呼び出され、日本語テキストが返ってくる
- [〇] 処理中に ProgressBar と状態テキストが表示される
- [〇] 25MB 超過・対応外フォーマット時に日本語エラーが表示される

---

## 依存関係

- **前提**: #01、#02、#03、#05 完了
- **後続**: #09（議事録生成・保存）はこのチケットの `transcript` を受け取る
