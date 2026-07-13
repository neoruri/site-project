import Header from './components/Header'
import Footer from './components/Footer'
import AppRouter from './router'

function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 w-full">
        <AppRouter />
      </main>
      <Footer />
    </div>
  )
}

export default App
