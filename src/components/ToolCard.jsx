import { Link } from 'react-router-dom'

function ToolCard({ tool }) {
  const isActive = tool.status === 'active'

  const content = (
    <div
      className={`
        block h-full p-5 border border-gray-200 rounded-lg bg-white
        ${
          isActive
            ? 'hover:border-brand hover:shadow-md transition-all cursor-pointer'
            : 'opacity-60 cursor-not-allowed'
        }
      `}
    >
      <div className="flex items-center gap-2 mb-2">
        <h3 className="font-semibold text-gray-900">{tool.title}</h3>
        {tool.status === 'beta' && (
          <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded">
            Beta
          </span>
        )}
        {tool.status === 'comingSoon' && (
          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
            Coming Soon
          </span>
        )}
      </div>
      <p className="text-sm text-gray-600 leading-relaxed">{tool.description}</p>
    </div>
  )

  return isActive ? <Link to={tool.path}>{content}</Link> : content
}

export default ToolCard
