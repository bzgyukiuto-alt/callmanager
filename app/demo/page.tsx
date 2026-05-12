'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import { ProgressBar } from '@/components/ui/progress-bar'
import { FileDropzone } from '@/components/ui/file-dropzone'
import { Modal } from '@/components/ui/modal'
import { useToast } from '@/components/ui/toast'

export default function DemoPage() {
  const { showToast } = useToast()
  const [progress, setProgress] = useState(40)
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedFile, setSelectedFile] = useState<string | null>(null)

  const handleFileSelect = (file: File) => {
    setSelectedFile(file.name)
    showToast(`「${file.name}」を選択しました`, 'success')
  }

  return (
    <div className="min-h-screen bg-background p-10">
      <h1 className="mb-2 text-3xl font-bold text-foreground">UI コンポーネント デモ</h1>
      <p className="mb-10 text-muted-foreground">チケット #02 で実装した共通コンポーネントの一覧</p>

      <div className="grid gap-8">

        {/* Button */}
        <Section title="Button">
          <div className="flex flex-wrap gap-3">
            <Button variant="default">Default</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Destructive</Button>
            <Button variant="default" disabled>Disabled</Button>
          </div>
          <div className="mt-3 flex flex-wrap gap-3">
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
          </div>
        </Section>

        {/* Badge */}
        <Section title="Badge">
          <div className="flex flex-wrap gap-3">
            <Badge variant="default">デフォルト</Badge>
            <Badge variant="status-active">対応中</Badge>
            <Badge variant="status-waiting">連絡待ち</Badge>
            <Badge variant="status-done">完了</Badge>
          </div>
        </Section>

        {/* Card */}
        <Section title="Card">
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <h3 className="text-lg font-semibold text-card-foreground">カードタイトル</h3>
                <p className="text-sm text-muted-foreground">サブテキスト</p>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-foreground">カードのメインコンテンツがここに入ります。</p>
              </CardContent>
              <CardFooter className="justify-end gap-2">
                <Button variant="outline" size="sm">キャンセル</Button>
                <Button size="sm">保存</Button>
              </CardFooter>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">総件数</span>
                  <Badge variant="status-active">対応中 3件</Badge>
                </div>
                <p className="mt-2 text-4xl font-bold text-foreground">128</p>
              </CardContent>
            </Card>
          </div>
        </Section>

        {/* Spinner */}
        <Section title="Spinner">
          <div className="flex items-center gap-6">
            <div className="flex flex-col items-center gap-1">
              <Spinner size="sm" />
              <span className="text-xs text-muted-foreground">sm</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Spinner size="md" />
              <span className="text-xs text-muted-foreground">md</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Spinner size="lg" />
              <span className="text-xs text-muted-foreground">lg</span>
            </div>
          </div>
        </Section>

        {/* ProgressBar */}
        <Section title="ProgressBar">
          <div className="flex flex-col gap-4 max-w-md">
            <ProgressBar value={progress} label="音声を解析中... 約30秒かかります" />
            <ProgressBar value={100} label="アップロード完了" />
            <ProgressBar value={0} label="待機中" />
            <div className="flex items-center gap-3">
              <Button size="sm" variant="outline" onClick={() => setProgress(p => Math.max(0, p - 10))}>−10</Button>
              <span className="text-sm text-muted-foreground w-12 text-center">{progress}%</span>
              <Button size="sm" variant="outline" onClick={() => setProgress(p => Math.min(100, p + 10))}>+10</Button>
            </div>
          </div>
        </Section>

        {/* Toast */}
        <Section title="Toast">
          <div className="flex flex-wrap gap-3">
            <Button variant="default" onClick={() => showToast('データを保存しました', 'success')}>
              Success Toast
            </Button>
            <Button variant="destructive" onClick={() => showToast('エラーが発生しました。再試行してください', 'error')}>
              Error Toast
            </Button>
            <Button variant="outline" onClick={() => showToast('音声を解析中... 約30秒かかります', 'info')}>
              Info Toast
            </Button>
          </div>
        </Section>

        {/* FileDropzone */}
        <Section title="FileDropzone">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="mb-2 text-sm text-muted-foreground">Excel アップロード</p>
              <FileDropzone
                accept=".xlsx"
                onFileSelect={handleFileSelect}
                label="Excelファイルをドロップ、またはクリックして選択"
              />
            </div>
            <div>
              <p className="mb-2 text-sm text-muted-foreground">音声アップロード</p>
              <FileDropzone
                accept=".mp3,.m4a"
                onFileSelect={handleFileSelect}
                label="音声ファイルをドロップ、またはクリックして選択"
              />
            </div>
          </div>
          {selectedFile && (
            <p className="mt-2 text-sm text-foreground">
              選択中: <span className="font-medium">{selectedFile}</span>
            </p>
          )}
        </Section>

        {/* Modal */}
        <Section title="Modal">
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => setModalOpen(true)}>確認ダイアログを開く</Button>
            <Button
              variant="destructive"
              onClick={() => setModalOpen(true)}
            >
              削除確認を開く
            </Button>
          </div>
          <Modal
            open={modalOpen}
            onClose={() => setModalOpen(false)}
            title="データを削除しますか？"
            description="この操作は取り消せません。削除されたデータは復元できません。"
            confirmLabel="削除する"
            cancelLabel="キャンセル"
            variant="destructive"
            onConfirm={() => showToast('削除しました', 'success')}
          />
        </Section>

      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 border-b border-border pb-2 text-lg font-semibold text-foreground">
        {title}
      </h2>
      {children}
    </section>
  )
}
