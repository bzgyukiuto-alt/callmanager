# #07 問い合わせ集計ダッシュボード

## 概要
Supabase の `inquiries` テーブルからデータを取得し、
ステータス別・対応者別・カテゴリ別の集計をグラフ＋カードで表示する。
CSV エクスポート機能も含む。

---

## 対象ファイル

| ファイル | 作業内容 |
|---------|---------|
| `app/(dashboard)/inquiries/page.tsx` | ダッシュボードページ（#06 アップロードゾーンと同居） |
| `components/features/inquiries/summary-cards.tsx` | サマリーカード（総件数・完了率・未対応件数） |
| `components/features/inquiries/status-chart.tsx` | ステータス別 円グラフ |
| `components/features/inquiries/assignee-chart.tsx` | 対応者別 横棒グラフ |
| `components/features/inquiries/category-chart.tsx` | カテゴリ別 棒グラフ＋集計表 |
| `lib/supabase/inquiries.ts` | 集計クエリ関数（#06 と同ファイルに追記） |

---

## 実装仕様

### データ取得

```ts
// lib/supabase/inquiries.ts に追記

// 全件取得（集計はクライアントサイドで実施）
export async function fetchInquiries(): Promise<InquiryRow[]>
```

- ページマウント時と Excel アップロード完了後に呼び出す
- ローディング中は各グラフエリアに Spinner を表示

### サマリーカード

| カード | 算出方法 |
|-------|---------|
| 総件数 | `inquiries.length` |
| 完了率 | `完了件数 / 総件数 × 100`（小数点1桁） |
| 未対応件数 | `status === '対応中' または '連絡待ち'` の件数 |

- Card コンポーネントを使用（`bg-card border border-border`）
- 完了率が 80% 以上: 数値を `text-status-done`、未満: `text-status-active` で色付け

### ステータス別 円グラフ

- Chart.js `Doughnut` チャート
- 色：対応中 → `hsl(var(--status-active))`、連絡待ち → `hsl(var(--status-waiting))`、完了 → `hsl(var(--status-done))`
- グラフ脇に件数カード（Badge コンポーネント使用）

### 対応者別 横棒グラフ

- Chart.js `Bar`（horizontal: `indexAxis: 'y'`）
- 対応者：北川・秋山・桑原・清水・香田
- 総担当件数（青）と未完了件数（橙）を重ねて表示
- 棒の色は `hsl(var(--primary))` / `hsl(var(--status-active))`

### カテゴリ別 棒グラフ＋集計表

- Chart.js `Bar`（vertical）
- カテゴリ：出水不良・水漏れ・味・エラー・異物・異音・アプリ・その他
- グラフ下に件数・割合を示す集計テーブルを配置
- テーブルは `border border-border` の Card 内に収める

### CSV エクスポート

```ts
// 集計結果（カテゴリ別）を CSV に変換してダウンロード
// ファイル名: inquiry-summary_{YYYY-MM-DD}.csv
```

- 「CSVでダウンロード」Button（`variant="outline"`）をダッシュボード右上に配置

---

## ページレイアウト（概略）

```
[ アップロードゾーン（#06） ]

[ サマリーカード × 3 ]

[ ステータス円グラフ ]  [ 対応者別横棒グラフ ]

[ カテゴリ別棒グラフ + 集計テーブル ]

                              [ CSVダウンロード ]
```

---

## 受け入れ条件

- [〇] 3 種類のグラフが正しいデータで描画される
- [〇] サマリーカードが総件数・完了率・未対応件数を表示している
- [〇] データが 0 件の場合に「データがありません。Excelをアップロードしてください」と表示される
- [〇] CSV ダウンロードが動作し、カテゴリ別集計データが含まれている
- [〇] グラフの色がすべて CSS 変数トークンを使用している（HEX 直書き禁止）

---

## 依存関係

- **前提**: #01、#02、#03、#05、#06 完了
