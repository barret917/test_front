import { useSelector } from 'react-redux'
import type { RootState } from '@app/providers/store/store'
import styled from 'styled-components'
import { useEffect, useRef, useState } from 'react'
import { deleteUser, getAdminData, listUsers, updateUser, deleteObject } from '@shared/api/mockData'

export function AdminDashboard() {
  const user = useSelector((s: RootState) => s.auth.user)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState<string | null>(null)
  const [data, setData] = useState<{ users: any[]; objects: any[]; finance: any[] } | null>(null)
  const [userList, setUserList] = useState<Array<{ id: number; name: string; email: string; role: string }>>([])
  const [editingUser, setEditingUser] = useState<number | null>(null)
  const [editForm, setEditForm] = useState({ name: '', email: '', role: 'manager' })
  const [objects, setObjects] = useState<any[]>([])
  const hScrollRef = useRef<HTMLDivElement | null>(null)
  const [visibleCount, setVisibleCount] = useState(6)

  useEffect(() => {
    Promise.all([getAdminData(), listUsers()])
      .then(([d, u]) => {
        setData(d)
        setUserList(u)
        setObjects(d.objects || [])
      })
      .catch(() => setErr('Не удалось загрузить данные'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!objects.length) return
    setVisibleCount(Math.min(6, objects.length))
  }, [objects])

  useEffect(() => {
    const el = hScrollRef.current
    if (!el || !objects.length) return
    if (visibleCount >= objects.length) return
    if (el.scrollWidth <= el.clientWidth) {
      setVisibleCount((prev) => Math.min(prev + 6, objects.length))
    }
  }, [visibleCount, objects])

  useEffect(() => {
    const el = hScrollRef.current
    if (!el || !objects.length) return
    const onScroll = () => {
      const nearEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 48
      if (nearEnd) {
        setVisibleCount((prev) => Math.min(prev + 6, objects.length))
      }
    }
    el.addEventListener('scroll', onScroll)
    let ro: ResizeObserver | null = null
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(() => {
        if (visibleCount < objects.length && el.scrollWidth <= el.clientWidth) {
          setVisibleCount((prev) => Math.min(prev + 6, objects.length))
        }
      })
      ro.observe(el)
    }
    return () => {
      el.removeEventListener('scroll', onScroll)
      if (ro) ro.disconnect()
    }
  }, [objects, visibleCount])

  async function onDeleteUser(id: number) {
    await deleteUser(id)
    setUserList((prev) => prev.filter((u) => u.id !== id))
  }

  function startEditUser(u: { id: number; name: string; email: string; role: string }) {
    setEditingUser(u.id)
    setEditForm({ name: u.name, email: u.email, role: u.role })
  }

  async function onUpdateUser(e: React.FormEvent) {
    e.preventDefault()
    if (!editingUser) return
    const updated = await updateUser(editingUser, { name: editForm.name, email: editForm.email, role: editForm.role as any })
    setUserList((prev) => prev.map((u) => (u.id === editingUser ? updated : u)))
    setEditingUser(null)
  }

  function cancelEdit() {
    setEditingUser(null)
    setEditForm({ name: '', email: '', role: 'manager' })
  }

  // async function onUpdateObject(id: number, updates: any) {
  //   const updated = await updateObject(id, updates)
  //   setObjects((prev) => prev.map((obj) => (obj.id === id ? updated : obj)))
  // }

  async function onDeleteObject(id: number) {
    await deleteObject(id)
    setObjects((prev) => prev.filter((obj) => obj.id !== id))
  }
  return (
    <Wrapper className="container">
      <Title>Админ панель</Title>
      <p>Здравствуйте, {user?.name}</p>
      {loading && <LoadingText>Загрузка…</LoadingText>}
      {err && <ErrorText>{err}</ErrorText>}
      {data && (
        <Grid>
          <Card>
            <SectionTitle>Управление пользователями</SectionTitle>
            <UserList>
              {userList.length === 0 ? (
                <Empty>Нет пользователей</Empty>
              ) : userList.map((u) => (
                editingUser === u.id ? (
                  <EditForm key={u.id} onSubmit={onUpdateUser}>
                    <input placeholder="Имя" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required />
                    <input placeholder="Email" type="email" value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} required />
                    <select value={editForm.role} onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}>
                      <option value="manager">Менеджер</option>
                      <option value="client">Клиент</option>
                      <option value="support">Поддержка</option>
                      <option value="company_admin">Администратор</option>
                    </select>
                    <ButtonGroup>
                      <button type="submit">Сохранить</button>
                      <button type="button" onClick={cancelEdit}>Отмена</button>
                    </ButtonGroup>
                  </EditForm>
                ) : (
                  <UserRow key={u.id}>
                    <div className="left">
                      <strong>{u.name}</strong> — {u.email} ({u.role})
                    </div>
                    <ButtonGroup>
                      <button onClick={() => startEditUser(u)}>Изменить</button>
                      <button onClick={() => onDeleteUser(u.id)}>Удалить</button>
                    </ButtonGroup>
                  </UserRow>
                )
              ))}
            </UserList>
          </Card>
          <>
            <SectionTitle>Управление объектами</SectionTitle>
            {objects.length === 0 ? (
              <Empty>Нет объектов</Empty>
            ) : (
              <HScroll ref={hScrollRef}>
                <HRow>
                  {objects.slice(0, visibleCount).map((obj: any) => (
                    <RentCard key={obj.id} className="card">
                      <RentBody>
                        <KV><KVKey>Объект</KVKey><div>{obj.object}</div></KV>
                        <KV><KVKey>Адрес</KVKey><div>{obj.address}</div></KV>
                        <KV><KVKey>Период</KVKey><div>{obj.period}</div></KV>
                        <KV><KVKey>Сумма</KVKey><div>{obj.amount}</div></KV>
                        <KV><KVKey>Статус</KVKey><div><Badge $status={obj.status}>{obj.status}</Badge></div></KV>
                        <KV><KVKey>Арендатор</KVKey><div>{obj.tenant}</div></KV>
                        <ObjectActions>
                          <button onClick={() => {/* TODO: редактирование объекта */}}>Изменить</button>
                          <button onClick={() => onDeleteObject(obj.id)}>Удалить</button>
                        </ObjectActions>
                      </RentBody>
                    </RentCard>
                  ))}
                </HRow>
              </HScroll>
            )}
          </>
          <Card>
            <SectionTitle>Финансовые операции</SectionTitle>
            <ObjectsGrid>
              {data.finance.map((it) => (
                <ObjectCard key={it.id}>
                  <ObjectValue>{it.title}</ObjectValue>
                </ObjectCard>
              ))}
            </ObjectsGrid>
            <FinanceActions>
              <button>Просмотр отчётов</button>
              <button>Экспорт данных</button>
              <button>Настройки уведомлений</button>
            </FinanceActions>
          </Card>
        </Grid>
      )}
    </Wrapper>
  )
}

const Wrapper = styled.div`display: grid; gap: 16px;`
const Title = styled.h2`margin: 0;`
const LoadingText = styled.div``
const ErrorText = styled.div`color: #b91c1c;`
const Grid = styled.div`display: grid; gap: 16px; grid-template-columns: 1fr; align-items: stretch;`
const Card = styled.div`
  padding: 20px;
  background: ${({ theme }) => theme.colors.bg};
  border-radius: ${({ theme }) => theme.radius};
  box-shadow: ${({ theme }) => theme.shadow};
`
const SectionTitle = styled.h3`margin: 0 0 16px; font-size: 16px; font-weight: 600;`
const Empty = styled.div`color: ${({ theme }) => theme.colors.muted}; font-size: 14px; padding: 8px 0;`
const HScroll = styled.div`
  overflow-x: auto; 
  -webkit-overflow-scrolling: touch; 
  -ms-overflow-style: none; 
  scrollbar-width: none; 
  scroll-snap-type: x mandatory;
  width: 100%;
  &::-webkit-scrollbar { display: none; }
`
const HRow = styled.div`
  display: flex; gap: 16px; padding-bottom: 8px;
`
const RentCard = styled.div`flex: 0 0 360px; max-width: 360px; min-width: 360px; scroll-snap-align: start; padding: 14px; box-sizing: border-box;`
const RentBody = styled.div`display: grid; gap: 8px;`
const KV = styled.div`display: grid; grid-template-columns: 140px 1fr; gap: 8px; align-items: start; @media (max-width: 560px) { grid-template-columns: 1fr; }`
const KVKey = styled.div`color: ${({ theme }) => theme.colors.muted}; font-size: 13px;`
const Badge = styled.span<{$status: string}>`
  display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 12px;
  ${({ $status, theme }) => {
    const st = ($status || '').toLowerCase()
    if (st.includes('пробн')) return `background: #eef2ff; color: #3730a3;`
    if (st.includes('актив')) return `background: ${theme.colors.successBg}; color: ${theme.colors.successFg};`
    return `background: ${theme.colors.dangerBg}; color: ${theme.colors.dangerFg};`
  }}
`
const ObjectsGrid = styled.div`display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));`
const ObjectCard = styled.div`
  padding: 16px;
  background: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.radius};
  border: 1px solid ${({ theme }) => theme.colors.border};
`
const ObjectValue = styled.div`color: ${({ theme }) => theme.colors.fg}; font-size: 14px; font-weight: 500;`
const UserList = styled.div`display: grid; gap: 8px;`
const UserRow = styled.div`
  display: flex; gap: 8px; align-items: center; padding: 8px; border: 1px solid ${({ theme }) => theme.colors.border}; border-radius: ${({ theme }) => theme.radius};
  .left { flex: 1; }
`
const EditForm = styled.form`display: grid; gap: 8px; padding: 12px; border: 1px solid ${({ theme }) => theme.colors.primary}; border-radius: ${({ theme }) => theme.radius}; background: ${({ theme }) => theme.colors.surface};`
const ButtonGroup = styled.div`display: flex; gap: 8px;`
const ObjectActions = styled.div`display: flex; gap: 8px; margin-top: 12px; padding-top: 12px; border-top: 1px solid ${({ theme }) => theme.colors.border};`
const FinanceActions = styled.div`display: flex; gap: 8px; flex-wrap: wrap; margin-top: 16px; padding-top: 16px; border-top: 1px solid ${({ theme }) => theme.colors.border};`

