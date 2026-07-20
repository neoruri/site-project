import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import App from './App.jsx'
import './index.css'

// 빌드할 때 HTML 에 구워 둔 메타 태그를 걷어낸다.
// 크롤러용으로 넣어 둔 것이고, 화면에서는 SEO 컴포넌트가 같은 내용을 다시 넣기 때문에
// 그대로 두면 title·description 이 두 벌씩 남는다.
document
  .querySelectorAll('head [data-prerendered]')
  .forEach((el) => el.remove())

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </HelmetProvider>
  </StrictMode>
)
