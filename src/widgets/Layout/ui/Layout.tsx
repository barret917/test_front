import { NavLink, Outlet } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import type { RootState, AppDispatch } from '@app/providers/store/store'
import { ROLE_LABEL } from '@shared/config/roles'
import { logout } from '@features/auth/model/authSlice'
import styled from 'styled-components'

export function Layout() {
  const dispatch = useDispatch<AppDispatch>()
  const user = useSelector((s: RootState) => s.auth.user)

  return (
    <Root>
      <Header>
        <BrandWrap>
          <Avatar>{(user?.name || 'U').slice(0,1)}</Avatar>
          <BrandText>
            <BrandTitle>RentCRM</BrandTitle>
            {user && <BrandSub>{ROLE_LABEL[user.role]} • {user.name}</BrandSub>}
          </BrandText>
        </BrandWrap>
        <Nav>
          {user?.role === 'company_admin' && <StyledLink to="/admin">Админ</StyledLink>}
          {user?.role === 'manager' && <StyledLink to="/manager">Менеджер</StyledLink>}
          {user?.role === 'client' && <StyledLink to="/client">Клиент</StyledLink>}
          {user?.role === 'support' && <StyledLink to="/support">Поддержка</StyledLink>}
          {user && (
            <button onClick={() => dispatch(logout())}>Выйти</button>
          )}
        </Nav>
      </Header>
      <Main>
        <Outlet />
      </Main>
    </Root>
  )
}

const Root = styled.div`
  display: grid;
  grid-template-rows: 56px 1fr;
  min-height: 100vh;
`
const Header = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  background: linear-gradient(180deg, #ffffff 0%, #fafafa 100%);
`
const Nav = styled.nav`
  display: flex;
  gap: 12px;
  a { padding: 6px 10px; border-radius: 6px; }
  a.active { background: ${({ theme }) => theme.colors.bg}; border: 1px solid ${({ theme }) => theme.colors.border}; }
`
const StyledLink = styled(NavLink)``
const Main = styled.main`
  padding: 16px;
`
const BrandWrap = styled.div`display: flex; align-items: center; gap: 10px;`
const Avatar = styled.div`
  width: 28px; height: 28px; border-radius: 999px; display: inline-grid; place-items: center;
  background: color-mix(in srgb, ${({ theme }) => theme.colors.primary} 18%, #e2e8f0 82%);
  color: #0f172a; font-weight: 700; font-size: 12px;
`
const BrandText = styled.div`display: grid;`
const BrandTitle = styled.div`font-weight: 700;`
const BrandSub = styled.div`font-size: 12px; color: ${({ theme }) => theme.colors.muted};`


