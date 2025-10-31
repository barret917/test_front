import { useSelector } from 'react-redux'
import type { RootState } from '@app/providers/store/store'
import styled from 'styled-components'
import { useEffect, useRef, useState } from 'react'
import { downloadClientDoc, getClientData, getClientPayments, getClientDocuments } from '@shared/api/mockData'
 

export function ClientDashboard() {
  const user = useSelector((s: RootState) => s.auth.user)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState<string | null>(null)
  const [data, setData] = useState<{ rents: any[]; payments: any[]; docs: any[] } | null>(null)
  const [payments, setPayments] = useState<Array<{ id: number; rentId: number; object: string; period: string; dueDate: string; amount: string; status: 'paid' | 'due' | 'overdue'; paidAt?: string }>>([])
  const [payVisible, setPayVisible] = useState(10)
  const payRef = useRef<HTMLDivElement | null>(null)
  const [docs, setDocs] = useState<Array<{ id: number; name: string; type?: string; date?: string; size?: string; status?: string }>>([])
  const [docVisible, setDocVisible] = useState(10)
  const docRef = useRef<HTMLDivElement | null>(null)
  const hScrollRef = useRef<HTMLDivElement | null>(null)
  const [visibleCount, setVisibleCount] = useState(6)

  async function loadAll() {
    try {
      setLoading(true)
      setErr(null)
      const userId = user?.id || 0
      const [d, list, pays] = await Promise.all([
        getClientData(),
        getClientDocuments(userId),
        getClientPayments(userId),
      ])
      setData(d)
      setDocs(list as any)
      setPayments(pays as any)
      setPayVisible(Math.min(10, (pays as any).length))
      setDocVisible(Math.min(10, (list as any).length))
    } catch (e) {
      setErr('Не удалось загрузить данные')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadAll() }, [])
  useEffect(() => {
    const el = docRef.current
    if (!el || !docs.length) return
    const ensureFill = () => {
      if (el.scrollHeight <= el.clientHeight && docVisible < docs.length) {
        setDocVisible((prev) => Math.min(prev + 10, docs.length))
      }
    }
    ensureFill()
    const onScroll = () => {
      const nearEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 24
      if (nearEnd) setDocVisible((prev) => Math.min(prev + 10, docs.length))
    }
    el.addEventListener('scroll', onScroll)
    let ro: ResizeObserver | null = null
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(ensureFill)
      ro.observe(el)
    }
    return () => { el.removeEventListener('scroll', onScroll); if (ro) ro.disconnect() }
  }, [docs, docVisible])
  useEffect(() => {
    const el = payRef.current
    if (!el || !payments.length) return
    const ensureFill = () => {
      if (el.scrollHeight <= el.clientHeight && payVisible < payments.length) {
        setPayVisible((prev) => Math.min(prev + 10, payments.length))
      }
    }
    ensureFill()
    const onScroll = () => {
      const nearEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 24
      if (nearEnd) setPayVisible((prev) => Math.min(prev + 10, payments.length))
    }
    el.addEventListener('scroll', onScroll)
    let ro: ResizeObserver | null = null
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(ensureFill)
      ro.observe(el)
    }
    return () => { el.removeEventListener('scroll', onScroll); if (ro) ro.disconnect() }
  }, [payments, payVisible])

  useEffect(() => {
    if (!data?.rents) return
    setVisibleCount(Math.min(6, data.rents.length))
  }, [data])

  // Ensure we render enough cards to either enable scroll or show all
  useEffect(() => {
    const el = hScrollRef.current
    if (!el || !data?.rents?.length) return
    // If all items already visible, skip
    if (visibleCount >= data.rents.length) return
    // If content doesn't overflow yet, increase chunk
    if (el.scrollWidth <= el.clientWidth) {
      setVisibleCount((prev) => Math.min(prev + 6, data.rents!.length))
    }
  }, [visibleCount, data])

  useEffect(() => {
    const el = hScrollRef.current
    if (!el || !data?.rents) return
    const onScroll = () => {
      const nearEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 48
      if (nearEnd) {
        setVisibleCount((prev) => Math.min(prev + 6, data.rents.length))
      }
    }
    el.addEventListener('scroll', onScroll)
    let ro: ResizeObserver | null = null
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(() => {
        // On resize, ensure we fill
        const el2 = hScrollRef.current
        if (!el2) return
        if (el2.scrollWidth <= el2.clientWidth) {
          setVisibleCount((prev) => Math.min(prev + 6, data.rents.length))
        }
      })
      ro.observe(el)
    }
    return () => {
      el.removeEventListener('scroll', onScroll)
      if (ro) ro.disconnect()
    }
  }, [data])

  async function onDownload(id: number) {
    const file = await downloadClientDoc(id)
    const a = document.createElement('a')
    a.href = file.url
    a.download = file.name
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(file.url)
  }
  return (
    <Wrapper className="container">
      <Title>Личный кабинет</Title>
      <p>Здравствуйте, {user?.name}</p>
      {loading && <div>Загрузка…</div>}
      {err && (
        <div>
          <div style={{ color: '#b91c1c', marginBottom: 8 }}>{err}</div>
          <RetryBtn onClick={loadAll}>Повторить</RetryBtn>
        </div>
      )}
      {data && (
        <>
          <SectionTitle>Аренда</SectionTitle>
          {data.rents.length === 0 ? (
            <Empty>Нет активных аренд</Empty>
          ) : (
            <HScroll ref={hScrollRef}>
              <HRow>
                {data.rents.slice(0, visibleCount).map((r: any) => (
                  <RentCard key={r.id} className="card">
                    <RentBody>
                      <KV><KVKey>Объект</KVKey><div>{r.object}</div></KV>
                      <KV><KVKey>Адрес</KVKey><div>{r.address}</div></KV>
                      <KV><KVKey>Период</KVKey><div>{r.period}</div></KV>
                      <KV><KVKey>Сумма</KVKey><div>{r.amount}</div></KV>
                      <KV><KVKey>Статус</KVKey><div><Badge $status={r.status}>{r.status}</Badge></div></KV>
                      <KV><KVKey>Следующий платёж</KVKey><div>{r.nextPayment}</div></KV>
                    </RentBody>
                  </RentCard>
                ))}
              </HRow>
            </HScroll>
          )}
          <SectionTitle>Платежи</SectionTitle>
          <Grid>
            <Card className="card">
              <PaymentsScroll ref={payRef}>
                <PaymentsInner>
                  <PHeader>
                    <div>Объект</div>
                    <div>Период</div>
                    <div>Срок</div>
                    <div>Сумма</div>
                    <div>Статус</div>
                  </PHeader>
                  {payments.length === 0 ? (
                    <Empty>Платежей пока нет</Empty>
                  ) : payments.slice(0, payVisible).map((p) => (
                    <PRow key={p.id}>
                      <div>{p.object}</div>
                      <div>{p.period}</div>
                      <div>{p.dueDate}</div>
                      <div>{p.amount}</div>
                      <div>
                        <PayStatus $status={p.status}>{p.status === 'paid' ? 'Оплачен' : p.status === 'due' ? 'К оплате' : 'Просрочен'}</PayStatus>
                        {p.paidAt && <SmallMuted>от {p.paidAt}</SmallMuted>}
                      </div>
                    </PRow>
                  ))}
                </PaymentsInner>
              </PaymentsScroll>
            </Card>
          </Grid>
          <SectionTitle>Документы</SectionTitle>
          <Grid>
            <Card className="card">
              <DocsScroll ref={docRef}>
                <DHeader>
                  <div>Название</div>
                  <div>Тип</div>
                  <div>Дата</div>
                  <div>Размер</div>
                  <div>Действие</div>
                </DHeader>
                {docs.length === 0 ? (
                  <Empty>Документов пока нет</Empty>
                ) : docs.slice(0, docVisible).map((d) => (
                  <DRow key={d.id}>
                    <div>{d.name}</div>
                    <DType>{d.type}</DType>
                    <div>{d.date}</div>
                    <div>{d.size}</div>
                    <div>
                      <button onClick={() => onDownload(d.id)}>Скачать</button>
                    </div>
                  </DRow>
                ))}
              </DocsScroll>
            </Card>
          </Grid>
        </>
      )}
    </Wrapper>
  )
}

const Wrapper = styled.div`display: grid; gap: 16px;`
const Title = styled.h2`margin: 0;`
const RetryBtn = styled.button`padding: 8px 12px; border-radius: 8px;`
const Grid = styled.div`display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); align-items: stretch;`
const Card = styled.div`padding: 14px; width: 100%; height: 100%;`
const SectionTitle = styled.h3`margin: 0 0 6px; font-size: 16px; font-weight: 600;`
const Empty = styled.div`color: ${({ theme }) => theme.colors.muted}; font-size: 14px; padding: 8px 0;`
const HScroll = styled.div`
  overflow-x: auto; -webkit-overflow-scrolling: touch; -ms-overflow-style: none; scrollbar-width: none; scroll-snap-type: x mandatory;
  &::-webkit-scrollbar { display: none; }
`
const HRow = styled.div`
  display: flex; gap: 16px; overflow-x: auto; -webkit-overflow-scrolling: touch; padding-bottom: 8px;
  -ms-overflow-style: none; scrollbar-width: none; &::-webkit-scrollbar { display: none; }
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
const PaymentsScroll = styled.div`
  max-height: 280px; overflow-y: auto; -webkit-overflow-scrolling: touch;
  -ms-overflow-style: none; scrollbar-width: thin;
  &::-webkit-scrollbar { height: 6px; width: 6px; }
  &::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 999px; }
`
const PaymentsInner = styled.div`
  min-width: 760px;
  @media (max-width: 768px){ min-width: 640px; }
  @media (max-width: 560px){ min-width: 100%; }
`
const PHeader = styled.div`
  display: grid; grid-template-columns: 1.6fr 1fr 1fr 1fr 1fr; gap: 8px; align-items: center;
  font-size: 12px; color: ${({ theme }) => theme.colors.muted};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border}; padding: 6px 0;
  position: sticky; top: 0; background: ${({ theme }) => theme.colors.bg}; z-index: 1;
  @media (max-width: 560px) { display: none; }
`
const PRow = styled.div`
  display: grid; grid-template-columns: 1.6fr 1fr 1fr 1fr 1fr; gap: 8px; align-items: center; padding: 6px 0; border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  @media (max-width: 560px) {
    grid-template-columns: 1fr; gap: 6px; padding: 10px; border: 1px solid ${({ theme }) => theme.colors.border}; border-radius: 8px;
    & > div { display: grid; grid-template-columns: 110px 1fr; gap: 8px; }
    & > div:nth-child(1)::before { content: 'Объект'; color: ${({ theme }) => theme.colors.muted}; font-size: 12px; }
    & > div:nth-child(2)::before { content: 'Период'; color: ${({ theme }) => theme.colors.muted}; font-size: 12px; }
    & > div:nth-child(3)::before { content: 'Срок'; color: ${({ theme }) => theme.colors.muted}; font-size: 12px; }
    & > div:nth-child(4)::before { content: 'Сумма'; color: ${({ theme }) => theme.colors.muted}; font-size: 12px; }
    & > div:nth-child(5)::before { content: 'Статус'; color: ${({ theme }) => theme.colors.muted}; font-size: 12px; }
  }
`
const PayStatus = styled.span<{$status: 'paid'|'due'|'overdue'}>`
  display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 12px;
  ${({ $status, theme }) => $status === 'paid'
    ? `background: ${theme.colors.successBg}; color: ${theme.colors.successFg};`
    : $status === 'due'
      ? `background: ${theme.colors.warnBg}; color: ${theme.colors.warnFg};`
      : `background: ${theme.colors.dangerBg}; color: ${theme.colors.dangerFg};`}
`
const SmallMuted = styled.span`margin-left: 8px; color: ${({ theme }) => theme.colors.muted}; font-size: 12px;`
const DocsScroll = styled.div`
  max-height: 280px; overflow-y: auto; -webkit-overflow-scrolling: touch;
  -ms-overflow-style: none; scrollbar-width: thin;
  &::-webkit-scrollbar { height: 6px; width: 6px; }
  &::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 999px; }
`
const DHeader = styled.div`display: grid; grid-template-columns: 2fr 1fr 1fr 1fr auto; gap: 8px; align-items: center; font-size: 12px; color: ${({ theme }) => theme.colors.muted}; border-bottom: 1px solid ${({ theme }) => theme.colors.border}; padding: 6px 0;`
const DRow = styled.div`display: grid; grid-template-columns: 2fr 1fr 1fr 1fr auto; gap: 8px; align-items: center; padding: 6px 0; border-bottom: 1px solid ${({ theme }) => theme.colors.border};`
const DType = styled.div`font-size: 12px; color: ${({ theme }) => theme.colors.muted};`
