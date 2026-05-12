# #04 認証（ログイン画面・ルート保護）

## 概要
管理者 1 名のためのメール＋パスワード認証を実装する。
未認証アクセスはログイン画面にリダイレクトし、全ページを認証ガードで保護する。

---

## 対象ファイル

| ファイル | 作業内容 |
|---------|---------|
| `app/(auth)/login/page.tsx` | ログインフォーム画面 |
| `app/(auth)/login/layout.tsx` | ログイン画面専用レイアウト（中央揃えカード） |
| `middleware.ts` | 未認証時リダイレクト処理 |
| `lib/supabase/server.ts` | サーバーサイド用 Supabase クライアント（middleware 向け） |

---

## 実装仕様

### ログイン画面 `app/(auth)/login/page.tsx`

- メールアドレス・パスワードの入力フォーム
- 「ログイン」ボタン押下 → `supabase.auth.signInWithPassword()` 呼び出し
- 成功: `/dashboard` にリダイレクト
- 失敗: エラーメッセージを日本語で表示（例：「メールアドレスまたはパスワードが正しくありません」）
- ローディング中は Button を disabled + Spinner 表示

### ログイン画面レイアウト `app/(auth)/login/layout.tsx`

```tsx
// bg-background 全画面 + 中央に Card を配置
// RootLayout には手を加えない
export default function LoginLayout({ children }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      {children}
    </div>
  )
}
```

### middleware.ts

```ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  // セッション確認
  // 未認証 → /login にリダイレクト
  // 認証済みで /login アクセス → /dashboard にリダイレクト
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
```

### ログアウト

- ヘッダー or サイドバーに「ログアウト」ボタンを配置（#05 のレイアウトチケットと連携）
- `supabase.auth.signOut()` → `/login` にリダイレクト

---

## 受け入れ条件

- [〇] 未ログイン状態で `/dashboard` にアクセスすると `/login` にリダイレクトされる
- [〇] 正しい認証情報でログインすると `/dashboard` に遷移する
- [〇] ログイン失敗時に日本語エラーメッセージが表示される
- [〇] `app/layout.tsx`（RootLayout）に変更差分がない
- [〇] ログアウトでセッションが切れ `/login` に戻る

---

## 依存関係

- **前提**: #01 デザインシステム、#02 共通 UI コンポーネント、#03 Supabase 基盤 完了
