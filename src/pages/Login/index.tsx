import { FormEvent, useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { login } from '@features/auth/model/authSlice'
import type { RootState } from '@app/providers/store/store'
import styled from 'styled-components'
import logo from '@shared/assets/logo.svg'
import { useNavigate } from 'react-router-dom'
import { roleStartPath } from '@shared/config/roles'

export function LoginPage() {
  const dispatch = useDispatch()
  const status = useSelector((s: RootState) => s.auth.status)
  const error = useSelector((s: RootState) => s.auth.error)
  const user = useSelector((s: RootState) => s.auth.user)
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [showPw, setShowPw] = useState(false)
  const [capsOn, setCapsOn] = useState(false)
  const [touched, setTouched] = useState<{ email?: boolean; password?: boolean }>({})
  const emailFilled = useMemo(() => !!email, [email])
  const pwFilled = useMemo(() => !!password, [password])
  const emailValid = useMemo(() => /.+@.+\..+/.test(email), [email])
  const pwValid = useMemo(() => password.length >= 6, [password])

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!email || !password) return
    dispatch(login({ email, password, remember }) as any)
  }

  useEffect(() => {
    if (status === 'authenticated' && user) {
      navigate(roleStartPath(user.role), { replace: true })
    }
  }, [status, user, navigate])

  return (
    <Root>
      <Panel className="card">
        <Header>
          <Brand>
            <Logo src={logo} alt="Logo" />
            <div>
              <BrandName>RentCRM</BrandName>
              <Subtitle>Доступ к панели по ролям</Subtitle>
            </div>
          </Brand>
        </Header>
        <Form onSubmit={onSubmit}>
          <Field $filled={emailFilled} $hasError={!!(touched.email && !emailValid)}>
            <Input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, email: true }))}
              type="email"
              placeholder=" "
              required
              aria-label="Email"
            />
            <Floating>Email</Floating>
          </Field>
          <Field $filled={pwFilled} $hasError={!!(touched.password && !pwValid)}>
            <Input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyUp={(e) => setCapsOn((e.getModifierState && e.getModifierState('CapsLock')) || false)}
              onBlur={() => setTouched((t) => ({ ...t, password: true }))}
              type={showPw ? 'text' : 'password'}
              placeholder=" "
              required
              aria-label="Пароль"
            />
            <Floating>Пароль</Floating>
            <PwToggle type="button" aria-label={showPw ? 'Скрыть пароль' : 'Показать пароль'} onClick={() => setShowPw((v) => !v)}>
              {showPw ? '🙈' : '👁️'}
            </PwToggle>
          </Field>
          <FieldNote>
            {!emailValid && touched.email && <ErrorText>Введите корректный email</ErrorText>}
            {!pwValid && touched.password && <ErrorText>Минимум 6 символов</ErrorText>}
            {capsOn && <Caps>Caps Lock включён</Caps>}
          </FieldNote>
          <Row>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              <Hint>Запомнить меня</Hint>
            </label>
            <span style={{ marginLeft: 'auto' }}>Забыли пароль?</span>
          </Row>
          <Submit type="submit" disabled={status === 'loading' || !emailValid || !pwValid}>
            {status === 'loading' ? (<><Spinner />Входим…</>) : 'Войти'}
          </Submit>
          {error && <ErrorText>{error}</ErrorText>}
        </Form>
        <Footer>
          Примеры: admin@test.com / admin123, manager@test.com / manager123
        </Footer>
      </Panel>
    </Root>
  )
}

const Root = styled.div`
  display: grid; place-items: center; min-height: 100vh; padding: 16px;
  background: radial-gradient(1200px 600px at 80% -10%, #dbeafe 0%, transparent 55%),
              radial-gradient(900px 500px at -10% 100%, #fce7f3 0%, transparent 50%);
`
const Panel = styled.div`
  width: 100%; max-width: 420px; padding: 28px; animation: cardIn .35s ease;
  @keyframes cardIn { from { transform: translateY(6px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
`
const Header = styled.div`display: grid; gap: 6px; margin-bottom: 16px;`
const Brand = styled.div`display: flex; align-items: center; gap: 10px;`
const Logo = styled.img`width: 40px; height: 40px;`
const BrandName = styled.div`font-weight: 700; letter-spacing: .2px;`
const Subtitle = styled.div`color: ${({ theme }) => theme.colors.muted}; font-size: 14px;`

const Form = styled.form`display: grid; gap: 14px;`
const Field = styled.label<{$filled?: boolean; $hasError?: boolean}>`
  position: relative; display: grid; gap: 6px;
  ${({ $hasError, theme }) => $hasError ? `
    input { border-color: ${theme.colors.dangerFg}; }
    span { color: ${theme.colors.dangerFg}; }
  ` : ''}
`
const Input = styled.input`
  background: #fff; border: 1px solid ${({ theme }) => theme.colors.border}; border-radius: var(--radius);
  padding: 12px 12px; outline: none; transition: box-shadow .15s ease, border-color .15s ease;
  &::placeholder { color: transparent; }
  &:focus { border-color: color-mix(in srgb, ${({ theme }) => theme.colors.primary} 60%, #fff 40%);
            box-shadow: 0 0 0 3px color-mix(in srgb, ${({ theme }) => theme.colors.primary} 18%, #fff 82%); }
  &:placeholder-shown + span { top: 12px; transform: none; }
  &:not(:placeholder-shown) + span, &:focus + span { transform: translateY(-14px) scale(.92); top: -2px; background: #fff; }
`
const Floating = styled.span`
  position: absolute; left: 12px; top: 12px; color: ${({ theme }) => theme.colors.muted}; font-size: 14px;
  transition: transform .15s ease, top .15s ease, color .15s ease; background: transparent; padding: 0 4px;
`
const PwToggle = styled.button`
  position: absolute; right: 8px; top: 50%; transform: translateY(-50%);
  background: transparent; border: none; color: ${({ theme }) => theme.colors.muted}; padding: 6px;
  &:hover { color: ${({ theme }) => theme.colors.fg}; }
`
const FieldNote = styled.div`display: flex; gap: 8px; align-items: center; justify-content: space-between;`
const ErrorText = styled.div`color: #b91c1c; margin-top: 6px; font-size: 13px;`
const Caps = styled.span`color: #b45309; font-size: 12px;`
const Row = styled.div`display: flex; align-items: center; gap: 8px;`
const Hint = styled.span`font-size: 12px; color: ${({ theme }) => theme.colors.muted};`
const Submit = styled.button`width: 100%; margin-top: 6px; padding: 12px 16px; font-weight: 600;`
const Spinner = styled.span`
  width: 16px; height: 16px; border-radius: 999px; border: 2px solid rgba(255,255,255,.6);
  border-top-color: #fff; display: inline-block; vertical-align: middle; margin-right: 8px; animation: spin .7s linear infinite;
  @keyframes spin { to { transform: rotate(360deg); } }
`
const Footer = styled.div`margin-top: 12px; font-size: 13px; color: ${({ theme }) => theme.colors.muted};`


