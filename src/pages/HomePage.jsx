import SEO from '../components/SEO'
import ToolCard from '../components/ToolCard'
import { site, tools } from '../config/site'

function HomePage() {
  return (
    <>
      <SEO
        title={`${site.name} — 쇼핑몰·웹 실무 무료 도구함`}
        description={site.description}
      />

      <section className="max-w-4xl mx-auto px-4 py-12 md:py-20 text-center">
        <h1 className="text-3xl md:text-5xl font-bold mb-4 leading-tight">
          쇼핑몰·웹 실무를 위한
          <br />
          <span className="text-brand">무료 도구함</span>
        </h1>
        <p className="text-base md:text-lg text-gray-600 max-w-2xl mx-auto">
          {site.description}
        </p>
      </section>

      <section className="max-w-6xl mx-auto px-4 pb-20">
        <h2 className="text-xl md:text-2xl font-semibold mb-6">도구 목록</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </section>
    </>
  )
}

export default HomePage
