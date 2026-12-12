import { useState } from 'react'
import { BookOpen, Eye, EyeOff, Heart, Lock, Mail } from 'lucide-react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

interface LoginPageProps {
  onLocalLogin: () => void
}

export function LoginPage({ onLocalLogin }: LoginPageProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!isSupabaseConfigured || !supabase) {
      if (!email.trim() || !password.trim()) {
        setError('Preencha seu e-mail e sua senha para entrar.')
        return
      }
      onLocalLogin()
      return
    }

    setLoading(true)
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })

      if (authError) {
        if (authError.message.toLowerCase().includes('invalid login')) {
          setError('E-mail ou senha incorretos. Tente novamente com calma.')
        } else {
          setError(authError.message)
        }
      }
    } catch {
      setError('Não foi possível conectar agora. Tente novamente em instantes.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-paper)] px-5 py-10">
      <div className="page-turn-enter w-full max-w-md">
        {/* Quiet Brand Emblem */}
        <div className="mb-7 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--sage-soft)] text-[var(--sage)]">
            <BookOpen className="h-5 w-5" strokeWidth={1.6} />
          </div>
          <h1 className="mt-4 font-serif-book text-4xl font-normal text-[var(--ink)]">
            Cantinho da Ray
          </h1>
          <p className="mt-1.5 font-serif-book text-base italic text-[var(--ink-soft)]">
            Um espaço silencioso feito com amor de Lari para Ray.
          </p>
        </div>

        {/* Serene Paper Login Card */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[var(--line)] bg-[var(--bg-sheet)] p-7 sm:p-8"
        >
          <div className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-medium text-[var(--ink-soft)]"
              >
                E-mail
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
                  strokeWidth={1.6}
                />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  autoFocus
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ray@exemplo.com"
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg-paper)] py-2.5 pl-10 pr-3.5 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--sage)]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-medium text-[var(--ink-soft)]"
              >
                Senha
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
                  strokeWidth={1.6}
                />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Sua senha secreta"
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg-paper)] py-2.5 pl-10 pr-10 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--sage)]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.6} />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.6} />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-[#e3c5be] bg-[#faf1ef] px-3.5 py-2.5 text-xs text-[#8f493e]"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full rounded-full bg-[var(--sage)] py-2.5 text-sm font-medium text-[#F9F7F2] transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {loading ? 'Abrindo seu cantinho...' : 'Entrar'}
            </button>
          </div>

          {!isSupabaseConfigured && (
            <div className="mt-5 border-t border-[var(--line)] pt-4 text-center">
              <p className="text-[11px] leading-relaxed text-[var(--ink-muted)]">
                Modo local ativo (Supabase ainda não configurado no{' '}
                <code className="rounded bg-[var(--bg-linen)] px-1 py-0.5 text-[10px]">
                  .env
                </code>
                ).
              </p>
              <button
                type="button"
                onClick={onLocalLogin}
                className="mt-2 text-xs font-medium text-[var(--sage)] underline underline-offset-4 hover:opacity-80"
              >
                Entrar no modo de prévia local
              </button>
            </div>
          )}
        </form>

        <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-[var(--ink-muted)]">
          <Heart
            className="h-3 w-3 fill-[#b07b72] text-[#b07b72]"
            strokeWidth={1.6}
          />
          <span className="font-serif-book text-sm italic">
            3 anos e 4 meses · Lari &amp; Ray
          </span>
        </p>
      </div>
    </div>
  )
}
