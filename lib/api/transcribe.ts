import { supabase } from '../supabase/client'

/**
 * Edge Function `transcribe` を呼び出して音声を文字起こしする
 * @param audioPath  Storage 上のパス（例: audio/2025-01-01_xxx.mp3）
 * @returns          日本語文字起こしテキスト
 */
export async function transcribeAudio(audioPath: string): Promise<string> {
  const { data, error } = await supabase.functions.invoke('transcribe', {
    body: { audio_path: audioPath },
  })

  if (error) {
    throw new Error(`文字起こしに失敗しました: ${error.message}`)
  }

  if (!data?.transcript) {
    throw new Error('文字起こしに失敗しました。しばらく待ってから再試行してください')
  }

  return data.transcript as string
}
