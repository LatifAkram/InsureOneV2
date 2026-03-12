import { Link } from 'react-router-dom'
import Button from '@/components/ui/Button.tsx'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-app">
      <div className="text-center">
        <h1 className="font-display text-6xl font-bold text-purple-600 mb-4">404</h1>
        <p className="text-text-muted text-lg mb-8">Page not found</p>
        <Link to="/">
          <Button>Back to Home</Button>
        </Link>
      </div>
    </div>
  )
}
