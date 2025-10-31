import React from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import App from './App'
import { store } from '@app/providers/store/store'
import { initSession } from '@features/auth/model/authSlice'
import { ThemeProvider } from 'styled-components'
import { theme } from '@shared/styles/theme'
import { GlobalStyle } from '@app/providers/theme/GlobalStyle'

const rootElement = document.getElementById('root') as HTMLElement
if (!rootElement) {
  throw new Error('Root element with id "root" not found')
}

createRoot(rootElement).render(
  <React.StrictMode>
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <GlobalStyle />
        <App />
      </ThemeProvider>
    </Provider>
  </React.StrictMode>
)

// Восстановление сессии при старте
// eslint-disable-next-line @typescript-eslint/no-explicit-any
;(store.dispatch as any)(initSession())

