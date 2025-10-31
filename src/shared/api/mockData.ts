type Item = { id: number; title: string; subtitle?: string }

// In-memory storage for simple actions
let users = [
  { id: 1, name: 'Иван Админ', email: 'admin@test.com', role: 'company_admin' },
  { id: 2, name: 'Мария Менеджер', email: 'manager@test.com', role: 'manager' },
]

let requests = [
  { id: 1, title: 'Заявка на аренду офиса 48 м²', status: 'new' },
  { id: 2, title: 'Заявка на складское помещение 120 м²', status: 'in_progress' },
  { id: 3, title: 'Заявка на коворкинг, 1 рабочее место', status: 'new' },
  { id: 4, title: 'Заявка на офис 82 м², центр', status: 'closed' },
  { id: 5, title: 'Заявка на ритейл помещение 30 м²', status: 'in_progress' },
  { id: 6, title: 'Заявка на склад 60 м²', status: 'new' },
  { id: 7, title: 'Заявка на офис 15 м²', status: 'closed' },
  { id: 8, title: 'Заявка на ритейл 55 м²', status: 'in_progress' },
  { id: 9, title: 'Заявка на коворкинг кабинет', status: 'new' },
  { id: 10, title: 'Заявка на склад 200 м²', status: 'closed' },
  { id: 11, title: 'Заявка на офис 24 м²', status: 'new' },
  { id: 12, title: 'Заявка на ритейл 20 м²', status: 'in_progress' },
  { id: 13, title: 'Заявка на склад 90 м²', status: 'new' },
  { id: 14, title: 'Заявка на коворкинг 2 места', status: 'closed' },
  { id: 15, title: 'Заявка на офис 36 м²', status: 'in_progress' },
  { id: 16, title: 'Заявка на ритейл 75 м²', status: 'new' },
  { id: 17, title: 'Заявка на склад 35 м²', status: 'closed' },
  { id: 18, title: 'Заявка на офис 65 м²', status: 'in_progress' },
  { id: 19, title: 'Заявка на коворкинг переговорка', status: 'new' },
  { id: 20, title: 'Заявка на ритейл 18 м²', status: 'closed' },
]

let tickets = [
  { id: 1, subject: 'Не работает вход', status: 'new' },
  { id: 2, subject: 'Вопрос по оплате', status: 'open' },
]

let clientDocs = [
  { id: 1, name: 'Договор.pdf', content: 'Документ договора (мок)' },
  { id: 2, name: 'Акт_приема.pdf', content: 'Акт приема-передачи (мок)' },
]

// Manager mocks
let managerClients = [
  { id: 1, name: 'ООО Ромашка', contact: 'contact@romashka.ru', phone: '+7 900 111-22-33' },
  { id: 2, name: 'ИП Петров', contact: 'petrov@example.com', phone: '+7 900 222-33-44' },
  { id: 3, name: 'ООО Вектор', contact: 'hello@vector.io', phone: '+7 900 333-44-55' },
]

let viewings = [
  { id: 1, date: '2025-11-10', time: '11:00', object: 'Офис, 48 м²', client: 'ООО Ромашка', status: 'scheduled' },
  { id: 2, date: '2025-11-11', time: '15:30', object: 'Склад, 120 м²', client: 'ИП Петров', status: 'confirmed' },
]

function delay(ms: number) { return new Promise((r) => setTimeout(r, ms)) }

export async function getAdminData() {
  await delay(300)
  return {
    users: [
      { id: 1, title: `Всего пользователей: ${users.length}` },
      { id: 2, title: 'Новые за неделю: 8' },
    ] as Item[],
    objects: [
      {
        id: 1,
        object: 'Офис, 48 м²',
        address: 'ул. Ленина, 10',
        period: '01.09.2025 — 31.08.2026',
        amount: '25 000 ₽/мес',
        status: 'Активен',
        tenant: 'ООО Ромашка',
      },
      {
        id: 2,
        object: 'Склад, 120 м²',
        address: 'пр. Мира, 25',
        period: '01.07.2025 — 30.06.2026',
        amount: '40 000 ₽/мес',
        status: 'Активен',
        tenant: 'ИП Петров',
      },
      {
        id: 3,
        object: 'Коворкинг, 1 рабочее место',
        address: 'ул. Гагарина, 3',
        period: '15.10.2025 — 14.01.2026',
        amount: '8 500 ₽/мес',
        status: 'Пробный период',
        tenant: 'ООО Вектор',
      },
      {
        id: 4,
        object: 'Офис, 82 м²',
        address: 'ул. Победы, 7',
        period: '01.05.2025 — 30.04.2026',
        amount: '52 000 ₽/мес',
        status: 'Активен',
        tenant: 'ООО Альфа',
      },
      {
        id: 5,
        object: 'Ритейл, 30 м²',
        address: 'пр. Строителей, 12',
        period: '10.03.2025 — 09.03.2026',
        amount: '35 000 ₽/мес',
        status: 'Активен',
        tenant: 'ИП Сидоров',
      },
      {
        id: 6,
        object: 'Склад, 60 м²',
        address: 'ул. Складская, 1',
        period: '20.02.2025 — 19.02.2026',
        amount: '22 000 ₽/мес',
        status: 'Активен',
        tenant: 'ООО Бета',
      },
      {
        id: 7,
        object: 'Офис, 15 м²',
        address: 'ул. Центральная, 15',
        period: '01.01.2025 — 31.12.2025',
        amount: '12 000 ₽/мес',
        status: 'Активен',
        tenant: 'ИП Иванов',
      },
      {
        id: 8,
        object: 'Ритейл, 55 м²',
        address: 'ул. Лесная, 5',
        period: '01.06.2025 — 31.05.2026',
        amount: '47 000 ₽/мес',
        status: 'Активен',
        tenant: 'ООО Гамма',
      },
    ],
    finance: [
      { id: 5, title: 'Платежей за месяц: 312' },
      { id: 6, title: 'Выручка: 2.8 млн ₽' },
    ] as Item[],
  }
}

export async function listUsers() {
  await delay(200)
  return users
}

export async function createUser(u: { name: string; email: string; role: 'company_admin' | 'manager' | 'client' | 'support' }) {
  await delay(200)
  const id = Math.max(0, ...users.map((x) => x.id)) + 1
  const nu = { id, ...u }
  users = [nu, ...users]
  return nu
}

export async function deleteUser(id: number) {
  await delay(150)
  users = users.filter((u) => u.id !== id)
  return { ok: true }
}

export async function updateUser(id: number, updates: { name?: string; email?: string; role?: 'company_admin' | 'manager' | 'client' | 'support' }) {
  await delay(200)
  users = users.map((u) => (u.id === id ? { ...u, ...updates } : u))
  return users.find((u) => u.id === id)!
}

export async function updateObject(id: number, updates: { object?: string; address?: string; amount?: string; status?: string; tenant?: string }) {
  await delay(200)
  const adminData = await getAdminData()
  const updatedObjects = adminData.objects.map((obj: any) => (obj.id === id ? { ...obj, ...updates } : obj))
  // В реальном приложении здесь был бы вызов API
  return updatedObjects.find((obj: any) => obj.id === id)!
}

export async function deleteObject(id: number) {
  await delay(150)
  // В реальном приложении здесь был бы вызов API
  return { ok: true }
}

export async function getManagerData() {
  await delay(280)
  return {
    requests: [
      { id: 1, title: `Заявок всего: ${requests.length}` },
      { id: 2, title: `В работе: ${requests.filter(r => r.status !== 'closed').length}` },
    ] as Item[],
    clients: [
      { id: 3, title: 'Активных клиентов: 44' },
      { id: 4, title: 'Просмотров назначено: 10' },
    ] as Item[],
  }
}

export async function listRequests() {
  await delay(200)
  return requests
}

export async function updateRequestStatus(id: number, status: 'new' | 'in_progress' | 'closed') {
  await delay(200)
  requests = requests.map((r) => (r.id === id ? { ...r, status } : r))
  return requests.find((r) => r.id === id)!
}

export async function createRequest(title: string) {
  await delay(200)
  const id = Math.max(0, ...requests.map((r) => r.id)) + 1
  const nr = { id, title, status: 'new' as const }
  requests = [nr, ...requests]
  return nr
}

export async function listManagerClients(query?: string) {
  await delay(200)
  if (!query) return managerClients
  const q = query.toLowerCase()
  return managerClients.filter((c) => c.name.toLowerCase().includes(q) || c.contact.toLowerCase().includes(q) || c.phone.includes(query))
}

export async function listViewings() {
  await delay(200)
  return viewings
}

export async function createViewing(v: { date: string; time: string; object: string; client: string }) {
  await delay(200)
  const id = Math.max(0, ...viewings.map((x) => x.id)) + 1
  const nv = { id, status: 'scheduled', ...v }
  viewings = [nv, ...viewings]
  return nv
}

export async function updateViewingStatus(id: number, status: 'scheduled' | 'confirmed' | 'cancelled') {
  await delay(200)
  viewings = viewings.map((x) => (x.id === id ? { ...x, status } : x))
  return viewings.find((x) => x.id === id)!
}

export async function getClientData() {
  await delay(260)
  return {
    rents: [
      {
        id: 1,
        object: 'Офис, 48 м²',
        address: 'ул. Ленина, 10',
        period: '01.09.2025 — 31.08.2026',
        amount: '25 000 ₽/мес',
        status: 'Активен',
        nextPayment: '15.11.2025',
      },
      {
        id: 2,
        object: 'Склад, 120 м²',
        address: 'пр. Мира, 25',
        period: '01.07.2025 — 30.06.2026',
        amount: '40 000 ₽/мес',
        status: 'Активен',
        nextPayment: '10.11.2025',
      },
      {
        id: 3,
        object: 'Коворкинг, 1 рабочее место',
        address: 'ул. Гагарина, 3',
        period: '15.10.2025 — 14.01.2026',
        amount: '8 500 ₽/мес',
        status: 'Пробный период',
        nextPayment: '15.11.2025',
      },
      {
        id: 4,
        object: 'Офис, 82 м²',
        address: 'ул. Победы, 7',
        period: '01.05.2025 — 30.04.2026',
        amount: '52 000 ₽/мес',
        status: 'Активен',
        nextPayment: '01.12.2025',
      },
      {
        id: 5,
        object: 'Ритейл, 30 м²',
        address: 'пр. Строителей, 12',
        period: '10.03.2025 — 09.03.2026',
        amount: '35 000 ₽/мес',
        status: 'Активен',
        nextPayment: '10.11.2025',
      },
      {
        id: 6,
        object: 'Склад, 60 м²',
        address: 'ул. Складская, 1',
        period: '20.02.2025 — 19.02.2026',
        amount: '22 000 ₽/мес',
        status: 'Активен',
        nextPayment: '20.11.2025',
      },
      {
        id: 7,
        object: 'Офис, 15 м²',
        address: 'ул. Центральная, 15',
        period: '01.01.2025 — 31.12.2025',
        amount: '12 000 ₽/мес',
        status: 'Активен',
        nextPayment: '01.11.2025',
      },
      {
        id: 8,
        object: 'Ритейл, 55 м²',
        address: 'ул. Лесная, 5',
        period: '01.06.2025 — 31.05.2026',
        amount: '47 000 ₽/мес',
        status: 'Активен',
        nextPayment: '01.11.2025',
      },
      {
        id: 9,
        object: 'Коворкинг, кабинет',
        address: 'ул. Парковая, 8',
        period: '01.10.2025 — 31.12.2025',
        amount: '15 000 ₽/мес',
        status: 'Пробный период',
        nextPayment: '01.11.2025',
      },
      {
        id: 10,
        object: 'Склад, 200 м²',
        address: 'пр. Индустриальный, 77',
        period: '15.04.2025 — 14.04.2026',
        amount: '80 000 ₽/мес',
        status: 'Активен',
        nextPayment: '15.11.2025',
      },
      { id: 11, object: 'Офис, 24 м²', address: 'ул. Набережная, 2', period: '01.02.2025 — 31.01.2026', amount: '18 000 ₽/мес', status: 'Активен', nextPayment: '01.11.2025' },
      { id: 12, object: 'Ритейл, 20 м²', address: 'ул. Пушкина, 5', period: '10.01.2025 — 09.01.2026', amount: '28 000 ₽/мес', status: 'Активен', nextPayment: '10.11.2025' },
      { id: 13, object: 'Склад, 90 м²', address: 'ул. Промышленная, 4', period: '01.03.2025 — 28.02.2026', amount: '33 000 ₽/мес', status: 'Активен', nextPayment: '01.11.2025' },
      { id: 14, object: 'Коворкинг, 2 места', address: 'ул. Театральная, 1', period: '01.10.2025 — 31.12.2025', amount: '14 000 ₽/мес', status: 'Пробный период', nextPayment: '01.11.2025' },
      { id: 15, object: 'Офис, 36 м²', address: 'пр. Лунина, 11', period: '01.07.2025 — 30.06.2026', amount: '27 000 ₽/мес', status: 'Активен', nextPayment: '01.11.2025' },
      { id: 16, object: 'Ритейл, 75 м²', address: 'ул. Советская, 9', period: '01.05.2025 — 30.04.2026', amount: '58 000 ₽/мес', status: 'Активен', nextPayment: '01.11.2025' },
      { id: 17, object: 'Склад, 35 м²', address: 'ул. Ангарская, 7', period: '15.06.2025 — 14.06.2026', amount: '16 000 ₽/мес', status: 'Активен', nextPayment: '15.11.2025' },
      { id: 18, object: 'Офис, 65 м²', address: 'ул. Горького, 22', period: '01.09.2025 — 31.08.2026', amount: '45 000 ₽/мес', status: 'Активен', nextPayment: '01.11.2025' },
      { id: 19, object: 'Коворкинг, переговорка', address: 'ул. Цеховая, 6', period: '01.11.2025 — 31.12.2025', amount: '10 000 ₽/мес', status: 'Пробный период', nextPayment: '01.12.2025' },
      { id: 20, object: 'Ритейл, 18 м²', address: 'ул. Садовая, 13', period: '01.01.2025 — 31.12.2025', amount: '21 000 ₽/мес', status: 'Активен', nextPayment: '01.11.2025' },
      { id: 21, object: 'Склад, 300 м²', address: 'ул. Шоссейная, 101', period: '01.04.2025 — 31.03.2026', amount: '110 000 ₽/мес', status: 'Активен', nextPayment: '01.11.2025' },
      { id: 22, object: 'Офис, 12 м²', address: 'ул. Морская, 8', period: '01.02.2025 — 31.01.2026', amount: '9 500 ₽/мес', status: 'Активен', nextPayment: '01.11.2025' },
      { id: 23, object: 'Ритейл, 42 м²', address: 'ул. Рыночная, 3', period: '01.03.2025 — 28.02.2026', amount: '38 000 ₽/мес', status: 'Активен', nextPayment: '01.11.2025' },
      { id: 24, object: 'Склад, 150 м²', address: 'ул. Караванная, 2', period: '15.05.2025 — 14.05.2026', amount: '60 000 ₽/мес', status: 'Активен', nextPayment: '15.11.2025' },
      { id: 25, object: 'Офис, 100 м²', address: 'ул. Университетская, 1', period: '01.06.2025 — 31.05.2026', amount: '75 000 ₽/мес', status: 'Активен', nextPayment: '01.11.2025' },
    ],
    payments: [],
    docs: [],
  }
}

export async function getClientPayments(userId: number) {
  await delay(300)
  // Generate a larger mocked payment schedule (36 entries)
  const base = [
    { rentId: 1, object: 'Офис, 48 м²', amount: '25 000 ₽' },
    { rentId: 2, object: 'Склад, 120 м²', amount: '40 000 ₽' },
    { rentId: 3, object: 'Коворкинг, 1 место', amount: '8 500 ₽' },
  ]
  const months = [
    { name: 'Июль 2025', day: '10.07.2025' },
    { name: 'Август 2025', day: '10.08.2025' },
    { name: 'Сентябрь 2025', day: '10.09.2025' },
    { name: 'Октябрь 2025', day: '10.10.2025' },
    { name: 'Ноябрь 2025', day: '10.11.2025' },
    { name: 'Декабрь 2025', day: '10.12.2025' },
    { name: 'Январь 2026', day: '10.01.2026' },
    { name: 'Февраль 2026', day: '10.02.2026' },
    { name: 'Март 2026', day: '10.03.2026' },
    { name: 'Апрель 2026', day: '10.04.2026' },
    { name: 'Май 2026', day: '10.05.2026' },
    { name: 'Июнь 2026', day: '10.06.2026' },
  ]
  const payments: any[] = []
  let id = 1000
  for (let m = 0; m < months.length; m++) {
    for (let b = 0; b < base.length; b++) {
      id += 1
      const dueDate = base[b].rentId === 2 ? months[m].day.replace('10.', '15.') : months[m].day
      const statusIdx = (m + b) % 3 // rotate statuses
      const status = statusIdx === 0 ? 'paid' : statusIdx === 1 ? 'due' : 'overdue'
      payments.push({
        id,
        rentId: base[b].rentId,
        object: base[b].object,
        period: months[m].name,
        dueDate,
        amount: base[b].amount,
        status,
        paidAt: status === 'paid' ? dueDate.replace('10.', '09.').replace('15.', '14.') : undefined,
      })
    }
  }
  return payments
}

export async function listClientDocs(userId: number) {
  await delay(180)
  return clientDocs
}

export async function downloadClientDoc(docId: number) {
  await delay(120)
  const doc = clientDocs.find((d) => d.id === docId)
  if (!doc) throw new Error('Файл не найден')
  const blob = new Blob([doc.content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  return { url, name: doc.name }
}

export async function getClientDocuments(userId: number) {
  await delay(220)
  // Richer mock with metadata
  const docs = [
    { id: 1, name: 'Договор аренды.pdf', type: 'contract', date: '01.09.2025', size: '320 КБ', status: 'valid' },
    { id: 2, name: 'Акт приёма-передачи.pdf', type: 'act', date: '01.09.2025', size: '180 КБ', status: 'valid' },
    { id: 3, name: 'Счёт №1010.pdf', type: 'invoice', date: '10.10.2025', size: '95 КБ', status: 'paid' },
    { id: 4, name: 'Счёт №1111.pdf', type: 'invoice', date: '10.11.2025', size: '97 КБ', status: 'due' },
    { id: 5, name: 'Доп. соглашение.pdf', type: 'addendum', date: '15.10.2025', size: '210 КБ', status: 'valid' },
    { id: 6, name: 'Счёт №1212.pdf', type: 'invoice', date: '10.12.2025', size: '98 КБ', status: 'due' },
    { id: 7, name: 'Акт выполненных работ.pdf', type: 'act', date: '15.11.2025', size: '130 КБ', status: 'valid' },
    { id: 8, name: 'Счёт №1313.pdf', type: 'invoice', date: '10.01.2026', size: '100 КБ', status: 'due' },
  ]
  return docs
}

export async function getSupportData() {
  await delay(240)
  return {
    tickets: [
      { id: 1, title: `Всего тикетов: ${tickets.length}` },
      { id: 2, title: `Открытые: ${tickets.filter(t => t.status !== 'closed').length}` },
    ] as Item[],
    macros: [
      { id: 3, title: 'Шаблоны ответов: 9' },
    ] as Item[],
  }
}

export async function listTickets() {
  await delay(200)
  return tickets
}

export async function updateTicketStatus(id: number, status: 'new' | 'open' | 'closed') {
  await delay(200)
  tickets = tickets.map((t) => (t.id === id ? { ...t, status } : t))
  return tickets.find((t) => t.id === id)!
}


