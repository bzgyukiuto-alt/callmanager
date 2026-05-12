/**
 * Supabase テーブル型定義
 * supabase/migrations/001_initial_schema.sql に対応
 */

export type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

// ----------------------------------------------------------------
// inquiries
// ----------------------------------------------------------------
export type Inquiry = {
  id: string
  no: number
  date: string | null            // date → ISO string (YYYY-MM-DD)
  customer_id: string | null
  category: string | null
  content: string | null
  answer: string | null
  status: InquiryStatus | null
  assignee: string | null
  completed_at: string | null    // date → ISO string
  uploaded_at: string            // timestamptz → ISO string
}

export type InquiryStatus = '対応中' | '連絡待ち' | '完了'

export type InquiryInsert = Omit<Inquiry, 'id' | 'uploaded_at'> & {
  id?: string
  uploaded_at?: string
}

// ----------------------------------------------------------------
// minutes
// ----------------------------------------------------------------
export type Minutes = {
  id: string
  title: string
  meeting_date: string | null    // date → ISO string
  transcript: string | null
  body: string | null
  audio_path: string | null
  created_at: string             // timestamptz → ISO string
  updated_at: string             // timestamptz → ISO string
}

export type MinutesInsert = Omit<Minutes, 'id' | 'created_at' | 'updated_at'> & {
  id?: string
  created_at?: string
  updated_at?: string
}

export type MinutesUpdate = Partial<MinutesInsert>

// ----------------------------------------------------------------
// trainees
// ----------------------------------------------------------------
export type Trainee = {
  id: string
  name: string
  joined_at: string | null       // date → ISO string
  categories: string[] | null
  created_at: string             // timestamptz → ISO string
}

export type TraineeInsert = Omit<Trainee, 'id' | 'created_at'> & {
  id?: string
  created_at?: string
}

// ----------------------------------------------------------------
// trainee_scores
// ----------------------------------------------------------------
export type TraineeScore = {
  id: string
  trainee_id: string
  evaluated_at: string           // date → ISO string
  knowledge: ScoreValue | null
  speed: ScoreValue | null
  accuracy: ScoreValue | null
  communication: ScoreValue | null
  self_solve: ScoreValue | null
  note: string | null
  created_at: string             // timestamptz → ISO string
}

/** 評価スコア: 1〜5 の整数 */
export type ScoreValue = 1 | 2 | 3 | 4 | 5

export type TraineeScoreInsert = Omit<TraineeScore, 'id' | 'created_at'> & {
  id?: string
  created_at?: string
}

// ----------------------------------------------------------------
// escalations
// ----------------------------------------------------------------
export type EscalationPriority = '高' | '中' | '低'
export type EscalationStatus   = '対応中' | '解決済み'

export type Escalation = {
  id: string
  inquiry_no: number | null
  customer_id: string | null
  title: string
  description: string | null
  priority: EscalationPriority
  status: EscalationStatus
  assignee: string | null
  escalated_at: string
  resolved_at: string | null
  created_at: string
  updated_at: string
}

export type EscalationInsert = Omit<Escalation, 'id' | 'created_at' | 'updated_at'> & {
  id?: string
  created_at?: string
  updated_at?: string
}

export type EscalationUpdate = Partial<EscalationInsert>

// ----------------------------------------------------------------
// Database 型（supabase-js v2 の型パラメータ用）
// ----------------------------------------------------------------
export type Database = {
  public: {
    Tables: {
      inquiries: {
        Row: Inquiry
        Insert: InquiryInsert
        Update: Partial<InquiryInsert>
        Relationships: []
      }
      minutes: {
        Row: Minutes
        Insert: MinutesInsert
        Update: MinutesUpdate
        Relationships: []
      }
      trainees: {
        Row: Trainee
        Insert: TraineeInsert
        Update: Partial<TraineeInsert>
        Relationships: []
      }
      trainee_scores: {
        Row: TraineeScore
        Insert: TraineeScoreInsert
        Update: Partial<TraineeScoreInsert>
        Relationships: []
      }
      escalations: {
        Row: Escalation
        Insert: EscalationInsert
        Update: EscalationUpdate
        Relationships: []
      }
    }
    Views: {}
    Functions: {}
  }
}
