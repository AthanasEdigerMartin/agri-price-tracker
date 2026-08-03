import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { loginUser, requestPasswordReset } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showForgot, setShowForgot] = useState(false)
  const [forgotUsername, setForgotUsername] = useState('')
  const [forgotMessage, setForgotMessage] = useState('')
  const [forgotLoading, setForgotLoading] = useState(false)

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async e => {
  e.preventDefault()
  setLoading(true)
  setError('')
  try {
    const res = await loginUser(form)
    login(res.data.user)
    navigate('/')
  } catch (err) {
    setError('Invalid username or password.')
    setForm({ ...form, password: '' })  // futa password field
  } finally {
    setLoading(false)
  }
}

  const handleForgotSubmit = async e => {
    e.preventDefault()
    if (!forgotUsername) {
      setForgotMessage('❌ Please enter your username.')
      return
    }
    setForgotLoading(true)
    try {
      await requestPasswordReset({ username: forgotUsername })
      setForgotMessage('✅ Request sent! Your administrator will reset your password shortly.')
      setForgotUsername('')
    } catch (err) {
      if (err.response?.data?.error) {
        setForgotMessage(`❌ ${err.response.data.error}`)
      } else {
        setForgotMessage('❌ Failed to send request. Try again.')
      }
    } finally {
      setForgotLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-xl shadow p-8 w-full max-w-md">
        {!showForgot ? (
          <>
            <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">🌾 Login</h2>
            {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Username</label>
                <input
                  name="username"
                  type="text"
                  value={form.username}
                  onChange={handleChange}
                  className="w-full border rounded px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Password</label>
                <div className="relative">
                  <input
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={handleChange}
                    className="w-full border rounded px-3 py-2 text-sm pr-20"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
                  >
                    {showPassword ? '🙈 Hide' : '👁️ Show'}
                  </button>
                </div>
              </div>
              <div className="text-right">
                <button
                  type="button"
                  onClick={() => { setShowForgot(true); setForgotMessage('') }}
                  className="text-xs text-green-700 hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
              <button
                type="submit"
                className="w-full bg-green-700 text-white py-2 rounded hover:bg-green-800 transition"
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </form>
            <p className="text-center text-sm text-gray-500 mt-4">
              Don't have an account?{' '}
              <Link to="/register" className="text-green-700 font-medium hover:underline">
                Register
              </Link>
            </p>
          </>
        ) : (
          <>
            <h2 className="text-2xl font-bold text-gray-800 mb-2 text-center">🔑 Forgot Password</h2>
            <p className="text-sm text-gray-500 text-center mb-6">
              Enter your username and your administrator will reset your password.
            </p>
            {forgotMessage && (
              <div className={`mb-4 px-4 py-3 rounded text-sm ${
                forgotMessage.startsWith('✅')
                  ? 'bg-green-100 text-green-700'
                  : 'bg-red-100 text-red-600'
              }`}>
                {forgotMessage}
              </div>
            )}
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Username</label>
                <input
                  type="text"
                  value={forgotUsername}
                  onChange={e => setForgotUsername(e.target.value)}
                  placeholder="Enter your username"
                  className="w-full border rounded px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-green-700 text-white py-2 rounded hover:bg-green-800 transition text-sm"
              >
                {forgotLoading ? 'Submitting...' : 'Submit Request'}
              </button>
            </form>
            <div className="text-center mt-4">
              <button
                type="button"
                onClick={() => { setShowForgot(false); setForgotMessage('') }}
                className="text-sm text-green-700 hover:underline"
              >
                ← Back to Login
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}