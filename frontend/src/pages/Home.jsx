import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { checkPasswordResetNotification, dismissPasswordResetNotification } from '../services/api'

export default function Home() {
  const { user } = useAuth()
  const [notification, setNotification] = useState(null)

  useEffect(() => {
    if (user) {
      checkPasswordResetNotification(user.id).then(res => {
        if (res.data.has_notification) {
          setNotification(res.data.reset_id)
        }
      }).catch(() => {})
    }
  }, [user])

  const handleDismiss = async () => {
    try {
      await dismissPasswordResetNotification(notification)
      setNotification(null)
    } catch {}
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Password Reset Notification */}
      {notification && (
        <div className="bg-amber-50 border-l-4 border-amber-500 px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <span className="text-amber-500 text-xl">🔑</span>
            <div>
              <p className="text-amber-800 font-medium text-sm">Password Reset Notice</p>
              <p className="text-amber-700 text-xs">
                Your password was recently reset by the administrator. If you did not request this, please contact your admin immediately.
              </p>
            </div>
          </div>
          <button
            onClick={handleDismiss}
            className="text-amber-500 hover:text-amber-700 text-sm font-medium ml-4 whitespace-nowrap"
          >
            ✓ Dismiss
          </button>
        </div>
      )}

      {/* Hero Section */}
      <div className="bg-green-700 text-white py-20 px-6 text-center">
        <h1 className="text-4xl font-bold mb-4">
          Agricultural Market Price Tracker
        </h1>
        <p className="text-lg text-green-100 max-w-2xl mx-auto mb-8">
          Real-time and predicted prices for Maize and Rice in Mbeya markets.
          Make informed decisions. Reduce dependency on middlemen.
        </p>
        <div className="flex justify-center gap-4">
          <Link
            to="/prices"
            className="bg-white text-green-700 font-semibold px-6 py-3 rounded-lg hover:bg-green-50 transition"
          >
            View Current Prices
          </Link>
          <Link
            to="/predictions"
            className="border border-white text-white font-semibold px-6 py-3 rounded-lg hover:bg-green-600 transition"
          >
            View Predictions
          </Link>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-5xl mx-auto py-16 px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white rounded-xl shadow p-6 text-center">
          <div className="text-4xl mb-4">📊</div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Current Prices</h3>
          <p className="text-gray-500 text-sm">
            View up-to-date market prices for Maize and Rice across Mbeya markets.
          </p>
        </div>
        <div className="bg-white rounded-xl shadow p-6 text-center">
          <div className="text-4xl mb-4">🤖</div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">ML Predictions</h3>
          <p className="text-gray-500 text-sm">
            Machine learning forecasts future prices based on historical market data.
          </p>
        </div>
        <div className="bg-white rounded-xl shadow p-6 text-center">
          <div className="text-4xl mb-4">🌍</div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Mbeya Markets</h3>
          <p className="text-gray-500 text-sm">
            Covers Central Market, Soweto Market, Kariakoo and more market data.
          </p>
        </div>
      </div>
    </div>
  )
}