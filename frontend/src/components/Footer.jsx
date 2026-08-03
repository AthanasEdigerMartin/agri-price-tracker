export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="bg-green-800 text-white mt-auto">
      <div className="max-w-5xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">

        {/* Brand */}
        <div>
          <h3 className="text-lg font-bold mb-2">🌾 AgriPrice Tracker</h3>
          <p className="text-green-300 text-sm">
            Empowering farmers and traders in Mbeya with real-time market prices and ML-powered predictions.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-green-300 mb-3">Quick Links</h3>
          <ul className="space-y-2 text-sm">
            <li><a href="/" className="hover:text-green-300 transition">Home</a></li>
            <li><a href="/prices" className="hover:text-green-300 transition">Current Prices</a></li>
            <li><a href="/predictions" className="hover:text-green-300 transition">Price Predictions</a></li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-green-300 mb-3">Contact</h3>
          <ul className="space-y-2 text-sm text-green-200">
            <li>📍 Mbeya, Tanzania</li>
            <li>📧 admin@agripricetracker.co.tz</li>
            <li>📞 +255 700 000 000</li>
          </ul>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-green-700 px-6 py-4">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center gap-2 text-xs text-green-400">
          <p>© {year} AgriPrice Tracker. All rights reserved.</p>
          <p>Developed by <span className="text-white font-medium">Ediger</span> — Mbeya, Tanzania</p>
        </div>
      </div>
    </footer>
  )
}