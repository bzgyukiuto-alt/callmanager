# #10 新人習熟度管理

## 概要
新人スタッフの登録・評価スコア入力・習熟度可視化（レーダーチャート・時系列グラフ・一覧テーブル）を実装する。

---

## 対象ファイル

| ファイル | 作業内容 |
|---------|---------|
| `app/(dashboard)/trainees/page.tsx` | 新人習熟度ページ |
| `components/features/trainees/trainee-form.tsx` | 新人登録フォーム |
| `components/features/trainees/trainee-list.tsx` | 新人一覧テーブル（習熟レベルバッジ付き） |
| `components/features/trainees/score-form.tsx` | 評価スコア入力フォーム |
| `components/features/trainees/radar-chart.tsx` | 最新スコアのレーダーチャート |
| `components/features/trainees/trend-chart.tsx` | 総合スコア時系列折れ線グラフ |
| `lib/supabase/trainees.ts` | `trainees` / `trainee_scores` テーブルの CRUD 関数 |
| `lib/trainees/score-utils.ts` | 習熟レベル判定・スコア集計ユーティリティ |

---

## 実装仕様

### `lib/supabase/trainees.ts`

```ts
export async function fetchTrainees(): Promise<TraineeRow[]>
export async function createTrainee(data: TraineeInsert): Promise<TraineeRow>
export async function updateTrainee(id: string, data: Partial<TraineeInsert>): Promise<void>

export async function fetchScoresByTrainee(traineeId: string): Promise<ScoreRow[]>
export async function saveScore(data: ScoreInsert): Promise<ScoreRow>
```

### `lib/trainees/score-utils.ts`

```ts
// 5 項目の平均を算出
export function calcAverage(score: ScoreRow): number

// 習熟レベルラベルを返す
export function getMasteryLevel(avg: number): {
  label: string       // '研修中' | '習熟中' | '一人立ち可' | '即戦力'
  color: string       // CSS 変数トークン名（例: 'text-destructive'）
}
```

| 平均スコア | レベル | トークン |
|-----------|-------|---------|
| 1.0〜2.4 | 研修中 | `text-destructive` |
| 2.5〜3.4 | 習熟中 | `text-status-active` |
| 3.5〜4.4 | 一人立ち可 | `text-status-done` |
| 4.5〜5.0 | 即戦力 | `text-primary` |

> 絵文字（🔴🟡🟢🔵）はラベルテキストに含めない。Badge の色でトークンを使用して区別する。

### TraineeForm コンポーネント

- 入力項目：氏名（必須）、入社日（date）、担当カテゴリ（チェックボックス複数選択）
- カテゴリ選択肢：出水不良・水漏れ・味・エラー・異物・異音・アプリ・その他
- 「登録」ボタン → `createTrainee()` → Toast + 一覧更新

### TraineeList コンポーネント

- 全新人の最新スコア（最新 `evaluated_at` の `trainee_scores`）を JOIN して表示
- カラム：氏名・入社日・担当カテゴリ・総合スコア・習熟レベル（Badge）・操作（スコア入力・編集）
- 行クリックでその新人の詳細（チャート）エリアを展開

### ScoreForm コンポーネント

```tsx
// props
traineeId: string
onSaved: () => void

// 評価項目（5 項目）× スライダー or 数値入力（1〜5）
const SCORE_FIELDS = [
  { key: 'knowledge',      label: '基礎知識' },
  { key: 'speed',          label: '対応速度' },
  { key: 'accuracy',       label: '正確性' },
  { key: 'communication',  label: 'コミュニケーション' },
  { key: 'self_solve',     label: '自己解決力' },
]
```

- 評価日（date、デフォルト：今日）
- コメント欄（任意）
- 「保存」→ `saveScore()` → Toast + チャート再取得

### RadarChart コンポーネント

- Chart.js `Radar`
- 5 項目を軸に最新スコアをプロット
- 軸スケール: 0〜5
- 色: `hsl(var(--primary))`（塗り: 20% 透明度）

### TrendChart コンポーネント

- Chart.js `Line`
- X 軸: 評価日（`evaluated_at`）、Y 軸: 総合スコア平均（0〜5）
- 色: `hsl(var(--primary))`

---

## ページレイアウト

```
[ TraineeForm（新人登録） ]

[ TraineeList（一覧テーブル）]
  └── 行展開時:
      [ ScoreForm ]  [ RadarChart ]  [ TrendChart ]
```

---

## 受け入れ条件

- [〇] 新人スタッフを登録・編集できる
- [〇] 評価スコア（5 項目 × 1〜5）を入力・保存できる
- [〇] レーダーチャートに最新スコアが表示される
- [〇] 時系列折れ線グラフに過去の総合スコア推移が表示される
- [〇] 一覧テーブルで習熟レベルが Badge で表示される
- [〇] CSV ダウンロードで全スコアデータが出力できる（推奨機能）
- [〇] グラフの色がすべて CSS 変数トークンを使用している（HEX 直書き禁止）

---

## 依存関係

- **前提**: #01、#02、#03、#05 完了
