# #02 共通 UI コンポーネント

## 概要
アプリ全体で再利用する UI コンポーネントを `components/ui/` に実装する。
デザイントークンは #01 で定義した CSS 変数のみを使用する。

---

## 対象ファイル

| ファイル | コンポーネント |
|---------|--------------|
| `components/ui/button.tsx` | Button（variant: default / outline / ghost / destructive） |
| `components/ui/card.tsx` | Card / CardHeader / CardContent / CardFooter |
| `components/ui/badge.tsx` | Badge（variant: default / status-active / status-waiting / status-done） |
| `components/ui/spinner.tsx` | Spinner（ローディングインジケーター） |
| `components/ui/toast.tsx` | Toast / ToastProvider（成功・エラー通知） |
| `components/ui/file-dropzone.tsx` | DropZone（ドラッグ＆ドロップ + ファイル選択ボタン） |
| `components/ui/progress-bar.tsx` | ProgressBar（文字起こし進捗表示用） |
| `components/ui/modal.tsx` | Modal（確認ダイアログ汎用） |

---

## 実装仕様

### Button
```tsx
type Variant = 'default' | 'outline' | 'ghost' | 'destructive'
// default: bg-primary text-primary-foreground
// outline: border border-border bg-transparent text-foreground
// ghost:   hover:bg-accent hover:text-accent-foreground
// destructive: bg-destructive text-white
```

### Badge
```tsx
// ステータスに対応したカラートークンを使用
// status-active:  bg-status-active/10 text-status-active
// status-waiting: bg-status-waiting/10 text-status-waiting
// status-done:    bg-status-done/10 text-status-done
```

### Toast
- 表示位置：右下固定（`fixed bottom-4 right-4`）
- 種別：`success` / `error` / `info`
- 自動消去：3000ms

### FileDropzone
- Props: `accept`（許可拡張子）、`onFileSelect(file: File): void`
- ドロップ時・クリック時の両方でファイルを受け付ける
- ドラッグオーバー中は `border-primary` にハイライト

### ProgressBar
- Props: `value: number`（0〜100）、`label?: string`
- バー色: `bg-primary`

---

## 受け入れ条件

- [〇] 全コンポーネントが `bg-background`・`text-foreground` 等のトークンクラスのみで着色されている
- [〇] Storybook 不要だが、各コンポーネントのファイル冒頭に Props の型定義コメントがある
- [〇] Toast が useContext / zustand などで全画面から呼び出し可能な状態になっている
- [〇] FileDropzone が `.xlsx`・`.mp3`・`.m4a` の accept 指定に対応している

---

## 依存関係

- **前提**: #01 デザインシステム 完了
