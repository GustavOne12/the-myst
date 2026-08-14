import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Wallet } from 'lucide-react'

import { useAuth } from '@/contexts/auth'
import { ApiError } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useTheme } from '@/contexts/theme'
import { cn } from '@/lib/utils'

type Mode = 'login' | 'register'

function Brand() {
  return (
    <div className="mb-8 flex flex-col items-center gap-4">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-card">
        <Wallet className="h-7 w-7" />
      </div>
      <div className="text-center">
        <h1 className="text-2xl font-semibold tracking-tight">GDS</h1>
        <p className="text-sm text-muted">Controle financeiro pessoal</p>
      </div>
    </div>
  )
}

function ModeSwitch({ mode, onChange }: { mode: Mode; onChange: (m: Mode) => void }) {
  return (
    <div className="mb-6 grid grid-cols-2 gap-1 rounded-xl border border-border bg-background p-1">
      {(['login', 'register'] as const).map((m) => (
        <button
          key={m}
          type="button"
          onClick={() => onChange(m)}
          className={cn(
            'rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150',
            mode === m
              ? 'bg-surface text-foreground shadow-sm'
              : 'text-muted hover:text-foreground',
          )}
        >
          {m === 'login' ? 'Entrar' : 'Criar conta'}
        </button>
      ))}
    </div>
  )
}

export function LoginPage() {
  const { status, login, register } = useAuth()
  const navigate = useNavigate()
  const { toggle, theme } = useTheme()

  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (status === 'authenticated') return <Navigate to="/" replace />

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      if (mode === 'login') {
        await login(email, password)
      } else {
        await register(email, password, displayName)
      }
      navigate('/', { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro inesperado. Tente novamente.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <button
        type="button"
        onClick={toggle}
        title={theme === 'light' ? 'Mudar para tema escuro' : 'Mudar para tema claro'}
        className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-xl text-muted transition-colors duration-150 hover:bg-surface-2 hover:text-foreground"
      >
        {theme === 'light' ? <SunIcon /> : <MoonIcon />}
      </button>

      <Brand />

      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle>{mode === 'login' ? 'Bem-vindo de volta' : 'Crie sua conta'}</CardTitle>
          <CardDescription>
            {mode === 'login'
              ? 'Entre com seu e-mail e senha para acessar seus dados.'
              : 'Apenas uma conta é permitida — este será o dono do sistema.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ModeSwitch mode={mode} onChange={setMode} />

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {mode === 'register' && (
              <div className="flex flex-col gap-2">
                <Label htmlFor="displayName">Nome</Label>
                <Input
                  id="displayName"
                  autoComplete="name"
                  placeholder="Como você quer ser chamado"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="flex flex-col gap-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="voce@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                placeholder={mode === 'login' ? 'Sua senha' : 'Mínimo de 6 caracteres'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
                {error}
              </p>
            )}

            <Button type="submit" size="lg" disabled={submitting} className="w-full">
              {submitting ? 'Aguarde…' : mode === 'login' ? 'Entrar' : 'Criar conta'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
    </svg>
  )
}