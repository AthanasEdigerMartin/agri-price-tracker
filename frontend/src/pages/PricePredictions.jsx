import { useEffect, useState } from 'react'
import { getCrops, getMarkets, getPredictions } from '../services/api'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts'

export default function PricePredictions() {
  const [crops, setCrops] = useState([])
  const [markets, setMarkets] = useState([])
  const [predictions, setPredictions] = useState([])
  const [selectedCrop, setSelectedCrop] = useState('')
  const [selectedMarket, setSelectedMarket] = useState('')
  const [weeks, setWeeks] = useState(24)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const priceRangeLabel = selectedCrop === 'Maize'
    ? '680 — 880 TZS/kg'
    : selectedCrop === 'Rice'
    ? '2,000 — 2,200 TZS/kg'
    : ''

  const yDomain = selectedCrop === 'Maize'
    ? [650, 900]
    : selectedCrop === 'Rice'
    ? [1950, 2250]
    : [650, 2250]

  useEffect(() => {
    getCrops().then(r => setCrops(r.data))
    getMarkets().then(r => setMarkets(r.data))
  }, [])

  const handlePredict = async () => {
    if (!selectedCrop || !selectedMarket) {
      setError('Please select both a crop and a market.')
      return
    }
    setError('')
    setLoading(true)
    try {
      const res = await getPredictions(selectedCrop, selectedMarket, weeks)
      setPredictions(res.data.predictions)
    } catch (e) {
      setError('Prediction failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const predValues = predictions.map(p => p.predicted_price)
  const minPred = predValues.length ? Math.min(...predValues).toFixed(2) : null
  const maxPred = predValues.length ? Math.max(...predValues).toFixed(2) : null
  const avgPred = predValues.length
    ? (predValues.reduce((a, b) => a + b, 0) / predValues.length).toFixed(2)
    : null

  return (
    <div className="max-w-5xl mx-auto py-10 px-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-2">🤖 Price Predictions</h1>
      

      {/* Controls */}
      <div className="bg-white rounded-xl shadow p-6 mb-8 flex flex-wrap gap-4 items-end">
        <div>
          <label className="block text-sm text-gray-600 mb-1">Crop</label>
          <select
            className="border rounded px-3 py-2 text-sm"
            value={selectedCrop}
            onChange={e => { setSelectedCrop(e.target.value); setPredictions([]) }}
          >
            <option value="">Select Crop</option>
            {crops.map(c => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Market</label>
          <select
            className="border rounded px-3 py-2 text-sm"
            value={selectedMarket}
            onChange={e => { setSelectedMarket(e.target.value); setPredictions([]) }}
          >
            <option value="">Select Market</option>
            {markets.map(m => (
              <option key={m.id} value={m.name}>{m.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Weeks Ahead</label>
          <select
            className="border rounded px-3 py-2 text-sm"
            value={weeks}
            onChange={e => setWeeks(e.target.value)}
          >
            <option value={4}>4 weeks (1 month)</option>
            <option value={8}>8 weeks (2 months)</option>
            <option value={12}>12 weeks (3 months)</option>
            <option value={16}>16 weeks (4 months)</option>
            <option value={20}>20 weeks (5 months)</option>
            <option value={24}>24 weeks (6 months)</option>
          </select>
        </div>
        <button
          onClick={handlePredict}
          className="bg-green-700 text-white px-5 py-2 rounded text-sm hover:bg-green-800 transition"
        >
          {loading ? 'Predicting...' : 'Predict'}
        </button>
      </div>

      {error && <p className="text-red-500 mb-4 text-sm">{error}</p>}

      {/* Summary Cards */}
      {predictions.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow p-4 text-center">
            <p className="text-xs text-gray-500 mb-1">Lowest Predicted Price</p>
            <p className="text-xl font-bold text-green-700">{minPred} TZS/kg</p>
          </div>
          <div className="bg-white rounded-xl shadow p-4 text-center">
            <p className="text-xs text-gray-500 mb-1">Highest Predicted Price</p>
            <p className="text-xl font-bold text-amber-600">{maxPred} TZS/kg</p>
          </div>
          <div className="bg-white rounded-xl shadow p-4 text-center">
            <p className="text-xs text-gray-500 mb-1">Average Predicted Price</p>
            <p className="text-xl font-bold text-blue-600">{avgPred} TZS/kg</p>
          </div>
        </div>
      )}

      {/* Chart */}
      {predictions.length > 0 && (
        <>
          <div className="bg-white rounded-xl shadow p-6 mb-8">
            <h2 className="text-lg font-semibold text-gray-700 mb-1">
              Predicted Price Trend — {selectedCrop} at {selectedMarket}
            </h2>
            <p className="text-xs text-gray-400 mb-4">
              {predictions.length} weeks from{' '}
              {predictions[0]?.date} to {predictions[predictions.length - 1]?.date}
            </p>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={predictions}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10 }}
                  interval={Math.floor(predictions.length / 6)}
                />
                <YAxis domain={yDomain} />
                <Tooltip formatter={(value) => [`${value} TZS/kg`, 'Predicted Price']} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="predicted_price"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  dot={predictions.length <= 12 ? { r: 4 } : false}
                  name="Predicted Price (TZS/kg)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Table */}
          <div className="bg-white rounded-xl shadow overflow-hidden">
            <div className="px-6 py-4 border-b">
              <h2 className="text-lg font-semibold text-gray-700">
                📋 Prediction Details ({predictions.length} weeks)
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-green-700 text-white">
                  <tr>
                    <th className="px-4 py-3 text-left">Week</th>
                    <th className="px-4 py-3 text-left">Date</th>
                    <th className="px-4 py-3 text-left">Predicted Price (TZS/kg)</th>
                    <th className="px-4 py-3 text-left">Trend</th>
                  </tr>
                </thead>
                <tbody>
                  {predictions.map((p, i) => {
                    const prev = i > 0 ? predictions[i - 1].predicted_price : null
                    const trend = prev === null
                      ? '—'
                      : p.predicted_price > prev ? '📈'
                      : p.predicted_price < prev ? '📉'
                      : '➡️'
                    return (
                      <tr key={i} className={i % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                        <td className="px-4 py-3">Week {p.week}</td>
                        <td className="px-4 py-3">{p.date}</td>
                        <td className="px-4 py-3 font-medium text-amber-600">
                          {p.predicted_price} TZS
                        </td>
                        <td className="px-4 py-3">{trend}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {predictions.length === 0 && !loading && (
        <p className="text-gray-500 text-center mt-10">
          Select a crop and market then click Predict to see forecasts.
        </p>
      )}
    </div>
  )
}