# #03 Supabase 基盤（DB・RLS・型定義・クライアント）

## 概要
Supabase プロジェクトのテーブル作成・RLS ポリシー設定・Edge Functions の雛形・フロントエンド用クライアントを整備する。

---

## 対象ファイル

| ファイル | 作業内容 |
|---------|---------|
| `supabase/migrations/001_initial_schema.sql` | テーブル DDL + RLS ポリシー |
| `supabase/functions/transcribe/index.ts` | Whisper API 呼び出し Edge Function |
| `supabase/functions/generate-minutes/index.ts` | Claude API 呼び出し Edge Function |
| `lib/supabase/client.ts` | ブラウザ用 supabase-js クライアント |
| `lib/supabase/types.ts` | テーブル型定義（手書き or `supabase gen types`） |

---

## テーブル DDL

### `inquiries`
```sql
create table public.inquiries (
  id           uuid primary key default gen_random_uuid(),
  no           integer not null,
  date         date,
  customer_id  text,
  category     text,
  content      text,
  answer       text,
  status       text,
  assignee     text,
  completed_at date,
  uploaded_at  timestamptz not null default now(),
  unique (no)
);
alter table public.inquiries enable row level security;
create policy "auth users only" on public.inquiries
  for all using (auth.role() = 'authenticated');
```

### `minutes`
```sql
create table public.minutes (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  meeting_date date,
  transcript   text,
  body         text,
  audio_path   text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
alter table public.minutes enable row level security;
create policy "auth users only" on public.minutes
  for all using (auth.role() = 'authenticated');
```

### `trainees`
```sql
create table public.trainees (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  joined_at  date,
  categories text[],
  created_at timestamptz not null default now()
);
alter table public.trainees enable row level security;
create policy "auth users only" on public.trainees
  for all using (auth.role() = 'authenticated');
```

### `trainee_scores`
```sql
create table public.trainee_scores (
  id            uuid primary key default gen_random_uuid(),
  trainee_id    uuid not null references public.trainees(id) on delete cascade,
  evaluated_at  date not null,
  knowledge     integer check (knowledge between 1 and 5),
  speed         integer check (speed between 1 and 5),
  accuracy      integer check (accuracy between 1 and 5),
  communication integer check (communication between 1 and 5),
  self_solve    integer check (self_solve between 1 and 5),
  note          text,
  created_at    timestamptz not null default now()
);
alter table public.trainee_scores enable row level security;
create policy "auth users only" on public.trainee_scores
  for all using (auth.role() = 'authenticated');
```

---

## Supabase Storage

```
バケット名: callcenter-files（private）
  audio/       ← 音声ファイル（MP3・M4A）
  exports/     ← 一時 CSV（任意）
```

```sql
insert into storage.buckets (id, name, public) values ('callcenter-files', 'callcenter-files', false);
create policy "auth users only" on storage.objects
  for all using (bucket_id = 'callcenter-files' and auth.role() = 'authenticated');
```

---

## Edge Functions 雛形

### `supabase/functions/transcribe/index.ts`
- リクエスト: `{ audio_path: string }` — Storage 上のパスを受け取る
- 処理: 署名付き URL 取得 → Whisper API (`whisper-1`, `language: ja`) に FormData で送信
- レスポンス: `{ transcript: string }`
- APIキー: `Deno.env.get('OPENAI_API_KEY')` で取得（環境変数に設定）

### `supabase/functions/generate-minutes/index.ts`
- リクエスト: `{ transcript: string }`
- 処理: Claude API に議事録生成プロンプトで送信
- レスポンス: `{ body: string }`
- APIキー: `Deno.env.get('ANTHROPIC_API_KEY')` で取得

---

## フロントエンドクライアント

```ts
// lib/supabase/client.ts
import { createBrowserClient } from '@supabase/ssr'
export const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)
```

```
// .env.local（.gitignore 対象）
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

---

## 受け入れ条件

- [×] 4 テーブルが Supabase ダッシュボード上に作成されている ※ SQL は正しく記述済みだが、ダッシュボードへの適用（`supabase db push` 等）が完了しているかコードのみでは確認不可
- [〇] 全テーブルに RLS が有効化され、認証済みユーザーのみ読み書き可能なポリシーが設定されている
- [〇] `callcenter-files` バケットが private で作成されている
- [〇] `lib/supabase/client.ts` が環境変数から初期化されている
- [〇] Edge Functions が `supabase functions deploy` でデプロイ可能な状態である
- [〇] `.env.local` が `.gitignore` に含まれている

---

## 依存関係

- **前提**: #01 デザインシステム 完了
- **並行可能**: #02 共通 UI コンポーネントと並行開発可
