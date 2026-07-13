import { Link } from 'react-router-dom'
import { site } from '../config/site'

function Header() {
  return (
    <header className="border-b border-gray-200 bg-white sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="font-bold text-lg text-gray-900 hover:text-brand transition-colors">
          {site.name}
        </Link>
        <nav className="flex gap-4 text-sm">
          <Link to="/" className="text-gray-600 hover:text-brand transition-colors">
            홈
          </Link>
        </nav>
      </div>
    </header>
  )
}

export default Header
