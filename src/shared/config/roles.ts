export type UserRole = 'company_admin' | 'manager' | 'client' | 'support'

export const ROLE_LABEL: Record<UserRole, string> = {
  company_admin: 'Администратор',
  manager: 'Менеджер',
  client: 'Клиент',
  support: 'Поддержка',
}

export function roleStartPath(role: UserRole): string {
  switch (role) {
    case 'company_admin':
      return '/admin'
    case 'manager':
      return '/manager'
    case 'client':
      return '/client'
    case 'support':
      return '/support'
  }
}


