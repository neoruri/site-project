import { Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage'
import NotFoundPage from './pages/NotFoundPage'
import ImageResizePage from './pages/tools/ImageResize'
import DetailSlicePage from './pages/tools/DetailSlice'

function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/tools/image-resize" element={<ImageResizePage />} />
      <Route path="/tools/detail-slice" element={<DetailSlicePage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default AppRouter
