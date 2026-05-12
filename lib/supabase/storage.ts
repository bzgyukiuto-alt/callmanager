import { supabase } from './client'

const BUCKET = 'callcenter-files'
const MAX_SIZE_BYTES = 25 * 1024 * 1024 // 25MB（Whisper API 制限）

/**
 * 音声ファイルを Supabase Storage にアップロードする
 * @param file        MP3 / M4A ファイル
 * @param meetingDate 'YYYY-MM-DD' 形式の MTG 日付（パス prefix に使用）
 * @returns           Storage 上のパス
 */
export async function uploadAudioFile(
  file: File,
  meetingDate: string,
): Promise<{ path: string }> {
  if (file.size > MAX_SIZE_BYTES) {
    throw new Error('ファイルサイズが上限（25MB）を超えています')
  }

  const timestamp = Date.now()
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
  const path = `audio/${meetingDate}_${timestamp}_${safeName}`

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { upsert: false })

  if (error) {
    throw new Error('音声ファイルのアップロードに失敗しました')
  }

  return { path }
}
