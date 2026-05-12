# #01 デザインシステム

## 概要
Tailwind CSS のテーマ設定・CSS カスタムプロパティ（デザイントークン）・グローバルスタイルを整備する。
以降のチケットはすべてここで定義した変数・クラスのみを使用する。

---

## 対象ファイル

| ファイル | 作業内容 |
|---------|---------|
| `tailwind.config.ts` | カスタムカラー・フォント・アニメーションを `theme.extend` に追加 |
| `app/globals.css` | CSS カスタムプロパティ（トークン）を `:root` に定義、Tailwind ディレクティブを記述 |

> `app/layout.tsx`（RootLayout）は **編集対象外**。フォントや `<body>` クラスはすでに確定済みとして扱う。

---

## 実装内容

### 1. `tailwind.config.ts`

```ts
theme: {
  extend: {
    colors: {
      background:  'hsl(var(--background))',
      foreground:  'hsl(var(--foreground))',
      card:        'hsl(var(--card))',
      'card-foreground': 'hsl(var(--card-foreground))',
      primary:     'hsl(var(--primary))',
      'primary-foreground': 'hsl(var(--primary-foreground))',
      secondary:   'hsl(var(--secondary))',
      'secondary-foreground': 'hsl(var(--secondary-foreground))',
      muted:       'hsl(var(--muted))',
      'muted-foreground': 'hsl(var(--muted-foreground))',
      accent:      'hsl(var(--accent))',
      'accent-foreground': 'hsl(var(--accent-foreground))',
      destructive: 'hsl(var(--destructive))',
      border:      'hsl(var(--border))',
      input:       'hsl(var(--input))',
      ring:        'hsl(var(--ring))',
      // ステータス専用トークン
      'status-active':   'hsl(var(--status-active))',
      'status-waiting':  'hsl(var(--status-waiting))',
      'status-done':     'hsl(var(--status-done))',
    },
    borderRadius: {
      lg: 'var(--radius)',
      md: 'calc(var(--radius) - 2px)',
      sm: 'calc(var(--radius) - 4px)',
    },
  },
}
```

> **禁止**：`gray-*`・`slate-*`・`zinc-*` などの Tailwind プリセットカラーユーティリティおよびベタ打ち HEX 値は一切使用しない。

### 2. `app/globals.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    /* ライトテーマ */
    --background:      0 0% 98%;
    --foreground:      222 47% 11%;
    --card:            0 0% 100%;
    --card-foreground: 222 47% 11%;
    --primary:         221 83% 53%;
    --primary-foreground: 0 0% 100%;
    --secondary:       210 40% 94%;
    --secondary-foreground: 222 47% 11%;
    --muted:           210 40% 94%;
    --muted-foreground: 215 16% 47%;
    --accent:          210 40% 94%;
    --accent-foreground: 222 47% 11%;
    --destructive:     0 84% 60%;
    --border:          214 32% 91%;
    --input:           214 32% 91%;
    --ring:            221 83% 53%;
    --radius:          0.5rem;

    /* ステータストークン */
    --status-active:   38 92% 50%;   /* 対応中 → amber */
    --status-waiting:  199 89% 48%;  /* 連絡待ち → sky */
    --status-done:     142 71% 45%;  /* 完了 → green */
  }
}

@layer base {
  * { @apply border-border; }
  body { @apply bg-background text-foreground; }
}
```

---

## 受け入れ条件

- [〇] `tailwind.config.ts` に全トークンが `hsl(var(--...))` 形式でマッピングされている
- [〇] `globals.css` で `:root` トークンが定義されており、`body` に `bg-background text-foreground` が適用されている
- [〇] `gray-*` 等のプリセットカラーユーティリティが使われていないことを確認（コードレビューで検証）
- [×] `app/layout.tsx` に変更差分がない ※ チケット #02 の ToastProvider 追加に伴い変更あり

---

## 依存関係

- なし（このチケットが全チケットの起点）
