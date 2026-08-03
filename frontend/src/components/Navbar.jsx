import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="bg-green-700 text-white px-6 py-4 flex justify-between items-center shadow-md">
      <Link to={user ? '/' : '/login'} className="text-xl font-bold tracking-wide">
        🌾 AgriPrice Tracker
      </Link>
      <div className="flex gap-6 items-center text-sm font-medium">
        {user ? (
          <>
            <Link to="/" className="hover:text-green-200 transition">Home</Link>
            <Link to="/prices" className="hover:text-green-200 transition">Prices</Link>
            <Link to="/predictions" className="hover:text-green-200 transition">Predictions</Link>
            {user.role === 'admin' && (
              <Link to="/admin-dashboard" className="hover:text-green-200 transition">
                Dashboard
              </Link>
            )}
            <span className="text-green-300">👤 {user.username}</span>
            <button
              onClick={handleLogout}
              className="bg-white text-green-700 px-3 py-1 rounded hover:bg-green-100 transition"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="hover:text-green-200 transition">Login</Link>
            <Link
              to="/register"
              className="bg-white text-green-700 px-3 py-1 rounded hover:bg-green-100 transition"
            >
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}