import { useEffect, useState } from 'react'
import { getCrops, getMarkets, getPrices } from '../services/api'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts'

export default function Prices() {
  const [crops, setCrops] = useState([])
  const [markets, setMarkets] = useState([])
  const [prices, setPrices] = useState([])
  const [selectedCrop, setSelectedCrop] = useState('')
  const [selectedMarket, setSelectedMarket] = useState('')
  const [loading, setLoading] = useState(false)

  // Detect selected crop name for range display
  const selectedCropName = crops.find(c => String(c.id) === String(selectedCrop))?.name || ''
  const priceRangeLabel = selectedCropName === 'Maize'
    ? '680 — 880 TZS/kg'
    : selectedCropName === 'Rice'
    ? '1,850 — 2,000 TZS/kg'
    : '680 — 2,000 TZS/kg'

  const yDomain = selectedCropName === 'Maize'
    ? [650, 900]
    : selectedCropName === 'Rice'
    ? [1800, 2050]
    : [650, 2050]

  useEffect(() => {
    getCrops().then(r => setCrops(r.data))
    getMarkets().then(r => setMarkets(r.data))
  }, [])

  const handleFilter = async () => {
    setLoading(true)
    try {
      const res = await getPrices(selectedCrop, selectedMarket)
      const filtered = res.data.filter(p => {
        const d = new Date(p.date)
        const year = d.getFullYear()
        const month = d.getMonth() + 1
        return year === 2026 && month >= 3 && month <= 9
      })
      setPrices(filtered)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const chartData = [...prices].reverse().map(p => ({
    date: p.date,
    price: parseFloat(p.price),
  }))

  const priceValues = prices.map(p => parseFloat(p.price))
  const minPrice = priceValues.length ? Math.min(...priceValues).toFixed(2) : null
  const maxPrice = priceValues.length ? Math.max(...priceValues).toFixed(2) : null
  const avgPrice = priceValues.length
    ? (priceValues.reduce((a, b) => a + b, 0) / priceValues.length).toFixed(2)
    : null

  return (
    <div className="max-w-5xl mx-auto py-10 px-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-2">📈 Current Market Prices</h1>
      

      {/* Filters */}
      <div className="bg-white rounded-xl shadow p-6 mb-8 flex flex-wrap gap-4 items-end">
        <div>
          <label className="block text-sm text-gray-600 mb-1">Crop</label>
          <select
            className="border rounded px-3 py-2 text-sm"
            value={selectedCrop}
            onChange={e => setSelectedCrop(e.target.value)}
          >
            <option value="">All Crops</option>
            {crops.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Market</label>
          <select
            className="border rounded px-3 py-2 text-sm"
            value={selectedMarket}
            onChange={e => setSelectedMarket(e.target.value)}
          >
            <option value="">All Markets</option>
            {markets.map(m => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </div>
        <button
          onClick={handleFilter}
          className="bg-green-700 text-white px-5 py-2 rounded text-sm hover:bg-green-800 transition"
        >
          {loading ? 'Loading...' : 'Filter'}
        </button>
      </div>

      {/* Summary Cards */}
      {prices.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow p-4 text-center">
            <p className="text-xs text-gray-500 mb-1">Lowest Price</p>
            <p className="text-xl font-bold text-green-700">{minPrice} TZS/kg</p>
          </div>
          <div className="bg-white rounded-xl shadow p-4 text-center">
            <p className="text-xs text-gray-500 mb-1">Highest Price</p>
            <p className="text-xl font-bold text-red-500">{maxPrice} TZS/kg</p>
          </div>
          <div className="bg-white rounded-xl shadow p-4 text-center">
            <p className="text-xs text-gray-500 mb-1">Average Price</p>
            <p className="text-xl font-bold text-blue-600">{avgPrice} TZS/kg</p>
          </div>
        </div>
      )}

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="bg-white rounded-xl shadow p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">
            Price Trend (Mar — Sep 2026)
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11 }}
                interval={Math.floor(chartData.length / 6)}
              />
              <YAxis domain={yDomain} />
              <Tooltip formatter={(value) => [`${value} TZS/kg`, 'Price']} />
              <Legend />
              <Line
                type="monotone"
                dataKey="price"
                stroke="#15803d"
                strokeWidth={2}
                dot={chartData.length <= 15 ? { r: 3 } : false}
                name="Price (TZS/kg)"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Table */}
      {prices.length > 0 ? (
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <div className="px-6 py-4 border-b">
            <h2 className="text-lg font-semibold text-gray-700">
              Price Records ({prices.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-green-700 text-white">
                <tr>
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-left">Crop</th>
                  <th className="px-4 py-3 text-left">Market</th>
                  <th className="px-4 py-3 text-left">Price (TZS/kg)</th>
                </tr>
              </thead>
              <tbody>
                {prices.map((p, i) => (
                  <tr key={p.id} className={i % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                    <td className="px-4 py-3">{p.date}</td>
                    <td className="px-4 py-3">{p.crop_name}</td>
                    <td className="px-4 py-3">{p.market_name}</td>
                    <td className="px-4 py-3 font-medium text-green-700">{p.price} TZS</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <p className="text-gray-500 text-center mt-10">
          Select a crop and/or market then click Filter.
        </p>
      )}
    </div>
  )
}