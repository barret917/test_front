import { useSelector } from 'react-redux'
import type { RootState } from '@app/providers/store/store'
import styled from 'styled-components'
import { useEffect, useState } from 'react'
import { getSupportData, listTickets, updateTicketStatus } from '@shared/api/mockData'

export function SupportDashboard() {
  const user = useSelector((s: RootState) => s.auth.user)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState<string | null>(null)
  const [data, setData] = useState<{ tickets: any[]; macros: any[] } | null>(null)
  const [items, setItems] = useState<Array<{ id: number; subject: string; status: 'new' | 'open' | 'closed' }>>([])

  useEffect(() => {
    Promise.all([getSupportData(), listTickets()])
      .then(([d, list]) => { setData(d); setItems(list as any) })
      .catch(() => setErr('Не удалось загрузить данные'))
      .finally(() => setLoading(false))
  }, [])

  async function setStatus(id: number, status: 'new' | 'open' | 'closed') {
    const upd = await updateTicketStatus(id, status)
    setItems((prev) => prev.map((t) => (t.id === id ? (upd as any) : t)))
  }
  return (
    <Wrapper className="container">
      <Title>Поддержка</Title>
      <p>Здравствуйте, {user?.name}</p>
      {loading && <LoadingText>Загрузка…</LoadingText>}
      {err && <ErrorText>{err}</ErrorText>}
      {data && (
        <Grid>
          <Card>
            <div>Тикеты</div>
            <List>
              {items.map((it) => (
                <Row key={it.id}>
                  <div>{it.subject}</div>
                  <button onClick={() => setStatus(it.id, 'new')} disabled={it.status === 'new'}>Новая</button>
                  <button onClick={() => setStatus(it.id, 'open')} disabled={it.status === 'open'}>Открыта</button>
                  <button onClick={() => setStatus(it.id, 'closed')} disabled={it.status === 'closed'}>Закрыта</button>
                </Row>
              ))}
            </List>
          </Card>
          <Card>
            <div>Шаблоны ответов</div>
            {data.macros.map((it) => (
              <Muted key={it.id}>{it.title}</Muted>
            ))}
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
const Grid = styled.div`display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); align-items: stretch;`
const Card = styled.div`
  padding: 20px;
  background: ${({ theme }) => theme.colors.bg};
  border-radius: ${({ theme }) => theme.radius};
  box-shadow: ${({ theme }) => theme.shadow};
`
const List = styled.div`display: grid; gap: 8px; margin-top: 8px;`
const Row = styled.div`display: grid; grid-template-columns: 1fr auto auto auto; gap: 8px; align-items: center; padding: 6px 0; border-bottom: 1px solid ${({ theme }) => theme.colors.border}; @media (max-width: 640px){ grid-template-columns: 1fr; }`
const Muted = styled.div`color: ${({ theme }) => theme.colors.muted}; font-size: 13px;`

