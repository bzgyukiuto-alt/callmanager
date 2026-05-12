import type { NextConfig } from 'next'

const securityHeaders = [
  // クリックジャッキング対策: iframe への埋め込みを全面禁止
  { key: 'X-Frame-Options', value: 'DENY' },
  // MIMEスニッフィング対策: ブラウザが Content-Type を勝手に変えるのを防ぐ
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // リファラー情報の漏洩を最小化（同一オリジン時のみフルURL送信）
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // 不要なブラウザ機能へのアクセスを制限
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=()',
  },
  // HTTPS強制（1年間 + サブドメイン適用）
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=31536000; includeSubDomains',
  },
  // XSS対策: スクリプトの読み込み元を制限するコンテンツセキュリティポリシー
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      // Next.js のインラインスクリプト・スタイルに必要
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline'",
      // Supabase API・Storage・Edge Functions
      `connect-src 'self' ${process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''} https://*.supabase.co wss://*.supabase.co`,
      // 画像はデータURLとSupabaseを許可
      `img-src 'self' data: ${process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''} https://*.supabase.co`,
      "font-src 'self'",
      // iframe は完全に禁止（X-Frame-Options と二重防御）
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; '),
  },
]

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // すべてのルートに適用
        source: '/(.*)',
        headers: securityHeaders,
      },
    ]
  },
}

export default nextConfig
