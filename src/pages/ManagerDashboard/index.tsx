import { useSelector } from 'react-redux'
import type { RootState } from '@app/providers/store/store'
import styled from 'styled-components'
import { useEffect, useState } from 'react'
import { listRequests, updateRequestStatus, listManagerClients, listViewings, updateViewingStatus, createViewing } from '@shared/api/mockData'

export function ManagerDashboard() {
  const user = useSelector((s: RootState) => s.auth.user)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState<string | null>(null)
  const [items, setItems] = useState<Array<{ id: number; title: string; status: 'new' | 'in_progress' | 'closed' }>>([])
  const [tab, setTab] = useState<'requests' | 'clients' | 'viewings'>('requests')
  const [clients, setClients] = useState<Array<{ id: number; name: string; contact: string; phone: string }>>([])
  const [query, setQuery] = useState('')
  const [viewings, setViewings] = useState<Array<{ id: number; date: string; time: string; object: string; client: string; status: 'scheduled' | 'confirmed' | 'cancelled' }>>([])
  const [newView, setNewView] = useState({ date: '', time: '', object: '', client: '' })
  const [reqFilter, setReqFilter] = useState<'all' | 'new' | 'in_progress' | 'closed'>('all')
  const [reqVisible, setReqVisible] = useState(12)

  useEffect(() => {
    Promise.all([listRequests(), listManagerClients(), listViewings()])
      .then(([reqs, cls, vws]) => {
        setItems(reqs as Array<{ id: number; title: string; status: 'new' | 'in_progress' | 'closed' }>)
        setClients(cls as any)
        setViewings(vws as any)
      })
      .catch(() => setErr('Не удалось загрузить данные'))
      .finally(() => setLoading(false))
  }, [])

  async function setStatus(id: number, status: 'in_progress' | 'closed') {
    const upd = await updateRequestStatus(id, status)
    setItems((prev) => prev.map((r) => (r.id === id ? (upd as any) : r)))
  }

  const filteredItems = items.filter((i) => (reqFilter === 'all' ? true : i.status === reqFilter))
  const visibleItems = filteredItems.slice(0, reqVisible)

  function onMoreRequests(e: React.UIEvent<HTMLDivElement>) {
    const el = e.currentTarget
    const nearEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 24
    if (nearEnd) setReqVisible((v) => Math.min(v + 12, filteredItems.length))
  }


  async function searchClients(q: string) {
    setQuery(q)
    const res = await listManagerClients(q)
    setClients(res as any)
  }

  async function setViewingStatus(id: number, status: 'scheduled' | 'confirmed' | 'cancelled') {
    const upd = await updateViewingStatus(id, status)
    setViewings((prev) => prev.map((x) => (x.id === id ? (upd as any) : x)))
  }

  async function createNewViewing(e: React.FormEvent) {
    e.preventDefault()
    if (!newView.date || !newView.time || !newView.object || !newView.client) return
    const nv = await createViewing(newView)
    setViewings((prev) => [nv as any, ...prev])
    setNewView({ date: '', time: '', object: '', client: '' })
  }
  return (
    <Wrapper className="container">
      <Title>Рабочая область менеджера</Title>
      <p>Здравствуйте, {user?.name}</p>
      {loading && <LoadingText>Загрузка…</LoadingText>}
      {err && <ErrorText>{err}</ErrorText>}
      {!loading && !err && (
        <Content>
          <Tabs>
            <Tab $active={tab==='requests'} onClick={() => setTab('requests')}>Заявки</Tab>
            <Tab $active={tab==='clients'} onClick={() => setTab('clients')}>Клиенты</Tab>
            <Tab $active={tab==='viewings'} onClick={() => setTab('viewings')}>Просмотры</Tab>
          </Tabs>

          {tab === 'requests' && (
            <RequestCard className="card">
              <StickyHead>
                <HeadContent>
                  <strong>Заявки</strong>
                  <SelectWrap>
                  <Select
                    value={reqFilter}
                    onChange={(e) => { setReqFilter(e.target.value as any); setReqVisible(12) }}
                  >
                    <option value="all">Все</option>
                    <option value="new">Новые</option>
                    <option value="in_progress">В работе</option>
                    <option value="closed">Закрытые</option>
                  </Select>
                  </SelectWrap>
                </HeadContent>
              </StickyHead>
              <ScrollList onScroll={onMoreRequests}>
                {filteredItems.length === 0 ? (
                  <EmptyState>Заявок нет</EmptyState>
                ) : visibleItems.map((it) => (
                  <Row key={it.id}>
                    <RowTitle><ReqBadge $status={it.status} /> {it.title}</RowTitle>
                    <ActionButtons>
                      {it.status === 'new' && (
                        <button onClick={() => setStatus(it.id, 'in_progress')}>Взять в работу</button>
                      )}
                      {it.status === 'in_progress' && (
                        <button onClick={() => setStatus(it.id, 'closed')}>Закрыть</button>
                      )}
                    </ActionButtons>
                  </Row>
                ))}
              </ScrollList>
            </RequestCard>
          )}

          {tab === 'clients' && (
            <Card>
              <StickyHead>
                <SearchInput placeholder="Поиск клиентов" value={query} onChange={(e) => searchClients(e.target.value)} />
              </StickyHead>
              <ScrollList>
                {clients.length === 0 ? (
                  <EmptyState>Клиентов не найдено</EmptyState>
                ) : clients.map((c) => (
                  <Row key={c.id}>
                    <ClientInfo>
                      <ClientName>{c.name}</ClientName>
                      <ClientContact>{c.contact} • {c.phone}</ClientContact>
                    </ClientInfo>
                    <ActionButtons>
                      <button>Позвонить</button>
                      <button>Написать</button>
                    </ActionButtons>
                  </Row>
                ))}
              </ScrollList>
            </Card>
          )}

          {tab === 'viewings' && (
            <Card>
              <StickyHead>Назначить просмотр</StickyHead>
              <ViewingForm onSubmit={createNewViewing}>
                <input type="date" value={newView.date} onChange={(e) => setNewView({ ...newView, date: e.target.value })} required />
                <input type="time" value={newView.time} onChange={(e) => setNewView({ ...newView, time: e.target.value })} required />
                <input placeholder="Объект" value={newView.object} onChange={(e) => setNewView({ ...newView, object: e.target.value })} required />
                <input placeholder="Клиент" value={newView.client} onChange={(e) => setNewView({ ...newView, client: e.target.value })} required />
                <button type="submit">Добавить</button>
              </ViewingForm>
              <ScrollListWithMargin>
                {viewings.length === 0 ? (
                  <EmptyState>Просмотров не запланировано</EmptyState>
                ) : viewings.map((v) => (
                  <Row key={v.id}>
                    <ViewingInfo>
                      <ViewingTitle>{v.date} {v.time} — {v.object}</ViewingTitle>
                      <ViewingClient>Клиент: {v.client}</ViewingClient>
                    </ViewingInfo>
                    <ActionButtons>
                      <button onClick={() => setViewingStatus(v.id, 'scheduled')} disabled={v.status === 'scheduled'}>Запланирован</button>
                      <button onClick={() => setViewingStatus(v.id, 'confirmed')} disabled={v.status === 'confirmed'}>Подтверждён</button>
                      <button onClick={() => setViewingStatus(v.id, 'cancelled')} disabled={v.status === 'cancelled'}>Отменён</button>
                    </ActionButtons>
                  </Row>
                ))}
              </ScrollListWithMargin>
            </Card>
          )}
        </Content>
      )}
    </Wrapper>
  )
}

const Wrapper = styled.div`display: grid; gap: 16px;`
const Title = styled.h2`margin: 0;`
const Tabs = styled.div`display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 24px;`
const Tab = styled.button<{ $active?: boolean }>`
  padding: 8px 12px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 999px;
  background: ${({ $active, theme }) => $active ? theme.colors.primary : theme.colors.bg};
  color: ${({ $active, theme }) => $active ? '#fff' : theme.colors.fg};
  cursor: pointer;
  transition: all 0.15s ease;
  
  &:hover {
    ${({ $active, theme }) => !$active ? `
      background: ${theme.colors.surface};
      border-color: ${theme.colors.primary};
    ` : ''}
  }
  
  ${({ $active }) => $active ? 'border-color: transparent;' : ''}
`
const RequestCard = styled.div`padding: 20px;`
const Row = styled.div`
  display: grid; grid-template-columns: 1fr auto; gap: 8px; align-items: center; padding: 8px 0; border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  @media (max-width: 640px) { grid-template-columns: 1fr; gap: 12px; }
`
const StickyHead = styled.div`position: sticky; top: 0; background: ${({ theme }) => theme.colors.bg}; padding: 6px 0; border-bottom: 1px solid ${({ theme }) => theme.colors.border}; z-index: 1; margin-bottom: 10px;`
const ScrollList = styled.div`display: grid; gap: 8px; max-height: 360px; overflow: auto; -webkit-overflow-scrolling: touch;`
const ReqBadge = styled.span<{ $status: 'new' | 'in_progress' | 'closed' }>`
  display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 8px; vertical-align: middle;
  ${({ $status }) => $status === 'new' ? 'background:#3730a3;' : $status === 'in_progress' ? 'background:#92400e;' : 'background:#166534;'}
`
const SelectWrap = styled.div`
  position: relative; display: inline-block;
  &::after {
    content: '';
    position: absolute; right: 10px; top: 50%; transform: translateY(-50%);
    width: 10px; height: 10px; pointer-events: none;
    background: linear-gradient(45deg, transparent 50%, ${({ theme }) => theme.colors.muted} 50%),
                linear-gradient(-45deg, transparent 50%, ${({ theme }) => theme.colors.muted} 50%);
    background-position: 0 0, 100% 0; background-size: 50% 100%; background-repeat: no-repeat;
    mask: radial-gradient(circle 7px at 50% 50%, #000 98%, transparent 100%);
    opacity: .9;
  }
`
const Select = styled.select`
  -webkit-appearance: none; -moz-appearance: none; appearance: none;
  padding: 8px 28px 8px 12px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.bg};
  color: ${({ theme }) => theme.colors.fg};
  outline: none;
  transition: box-shadow .15s ease, border-color .15s ease;
  &:focus { border-color: ${({ theme }) => theme.colors.primary}; box-shadow: 0 0 0 3px color-mix(in srgb, ${({ theme }) => theme.colors.primary} 18%, #fff 82%); }
  option { padding: 8px; }
  &::-ms-expand { display: none; }
`
const Content = styled.div``
const LoadingText = styled.div``
const ErrorText = styled.div`color: #b91c1c;`
const HeadContent = styled.div`display: flex; gap: 12px; align-items: center; flex-wrap: wrap;`
const EmptyState = styled.div`color: ${({ theme }) => theme.colors.muted};`
const RowTitle = styled.div``
const ActionButtons = styled.div`display: flex; gap: 8px; flex-wrap: wrap;`
const Card = styled.div`
  padding: 20px;
  background: ${({ theme }) => theme.colors.bg};
  border-radius: ${({ theme }) => theme.radius};
  box-shadow: ${({ theme }) => theme.shadow};
`
const SearchInput = styled.input`
  width: 100%;
  padding: 8px 12px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius};
  background: ${({ theme }) => theme.colors.bg};
  color: ${({ theme }) => theme.colors.fg};
  outline: none;
  &:focus { border-color: ${({ theme }) => theme.colors.primary}; }
`
const ClientInfo = styled.div``
const ClientName = styled.div`font-weight: 600;`
const ClientContact = styled.div`color: ${({ theme }) => theme.colors.muted}; font-size: 12px;`
const ViewingForm = styled.form`
  display: grid;
  gap: 8px;
  grid-template-columns: 1fr 1fr 1fr 1fr auto;
  align-items: center;
  margin-top: 8px;
  
  input {
    padding: 8px 12px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius};
    background: ${({ theme }) => theme.colors.bg};
    color: ${({ theme }) => theme.colors.fg};
    outline: none;
    &:focus { border-color: ${({ theme }) => theme.colors.primary}; }
  }
  
  button {
    padding: 8px 16px;
    background: ${({ theme }) => theme.colors.primary};
    color: #fff;
    border: none;
    border-radius: ${({ theme }) => theme.radius};
    cursor: pointer;
    &:hover { opacity: 0.9; }
  }
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`
const ScrollListWithMargin = styled(ScrollList)`margin-top: 8px;`
const ViewingInfo = styled.div``
const ViewingTitle = styled.div`font-weight: 600;`
const ViewingClient = styled.div`color: ${({ theme }) => theme.colors.muted}; font-size: 12px;`

