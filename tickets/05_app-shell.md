# #05 アプリシェル（Sidebar・Header・タブナビゲーション）

## 概要
認証済みユーザー向けのアプリ共通レイアウトを実装する。
サイドバー・ヘッダー・タブ切り替えナビゲーションを `app/(dashboard)/layout.tsx` に集約し、
RootLayout（`app/layout.tsx`）は **変更しない**。

---

## 対象ファイル

| ファイル | 作業内容 |
|---------|---------|
| `app/(dashboard)/layout.tsx` | ダッシュボード全体のシェルレイアウト |
| `components/layout/sidebar.tsx` | 左サイドバー（タブナビゲーション） |
| `components/layout/header.tsx` | 上部ヘッダー（タイトル・ログアウトボタン） |

---

## レイアウト構造

```
app/(dashboard)/layout.tsx
├── <Header />          ← 上部固定バー
└── <div className="flex">
    ├── <Sidebar />     ← 左固定サイドバー
    └── <main>          ← ページコンテンツ（children）
```

### レイアウト骨格

```tsx
// app/(dashboard)/layout.tsx
export default function DashboardLayout({ children }) {
  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
```

---

## Sidebar 仕様

| タブ | パス | アイコン |
|-----|------|---------|
| 問い合わせ集計 | `/dashboard/inquiries` | BarChart2 |
| 議事録作成 | `/dashboard/minutes` | FileText |
| 新人習熟度 | `/dashboard/trainees` | Users |

- 現在のパスに対応するタブを `bg-accent text-accent-foreground` でハイライト
- 非アクティブタブは `text-muted-foreground hover:bg-accent/50`
- サイドバー幅: `w-56`、背景: `bg-card border-r border-border`

### Header 仕様

- 左: アプリタイトル「コールセンター管理ツール」（`text-foreground font-semibold`）
- 右: ログアウトボタン（`variant="ghost"` の Button コンポーネント）
- 背景: `bg-card border-b border-border`、高さ: `h-14`

---

## ルーティング構成

```
app/
├── layout.tsx                    ← RootLayout（編集不可）
├── (auth)/
│   └── login/
│       ├── layout.tsx            ← ログイン専用レイアウト（#04）
│       └── page.tsx
└── (dashboard)/
    ├── layout.tsx                ← このチケットで実装
    ├── inquiries/
    │   └── page.tsx              ← #06・#07 で実装
    ├── minutes/
    │   └── page.tsx              ← #08・#09 で実装
    └── trainees/
        └── page.tsx              ← #10 で実装
```

---

## 受け入れ条件

- [〇] ダッシュボード配下のページが全て Header + Sidebar 付きで表示される
- [〇] タブ切り替えで `/dashboard/inquiries`・`/dashboard/minutes`・`/dashboard/trainees` に遷移する
- [〇] アクティブタブがハイライト表示される
- [〇] カラークラスがすべてデザイントークン（`bg-card`・`text-foreground` 等）を使用している
- [〇] `app/layout.tsx`（RootLayout）に変更差分がない

---

## 依存関係

- **前提**: #01 デザインシステム、#02 共通 UI コンポーネント、#04 認証 完了
