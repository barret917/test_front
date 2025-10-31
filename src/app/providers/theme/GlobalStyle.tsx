import { createGlobalStyle } from 'styled-components'

export const GlobalStyle = createGlobalStyle`
  :root {
    --radius: 8px;
  }
  * { box-sizing: border-box; }
  html, body, #root { height: 100%; }
  html, body { overflow-x: hidden; }
  body {
    margin: 0;
    font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial, "Apple Color Emoji", "Segoe UI Emoji";
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.fg};
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
  a { color: inherit; text-decoration: none; }
  button { cursor: pointer; font: inherit; }
  input, button { border: 1px solid ${({ theme }) => theme.colors.border}; border-radius: var(--radius); }
  input { padding: 10px 12px; }
  button { padding: 10px 14px; background: ${({ theme }) => theme.colors.primary}; color: #fff; border-color: transparent; }
  button:hover { background: ${({ theme }) => theme.colors.primaryHover}; }
  button:disabled { opacity: .6; cursor: default; }
  .container { width: 100%; max-width: 1280px; margin: 0 auto; padding: 20px; overflow-x: hidden; }
  .container img, .container svg, .container video { max-width: 100%; height: auto; }
  .card { background: ${({ theme }) => theme.colors.bg}; border: 1px solid ${({ theme }) => theme.colors.border}; border-radius: var(--radius); box-shadow: ${({ theme }) => theme.shadow}; }
`


