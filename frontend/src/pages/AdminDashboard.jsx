import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  getCrops, getMarkets, getPrices,
  addPriceRecord, deletePriceRecord, updatePriceRecord,
  getUsers, deleteUser, createUser, updateUser,
  resetUserPassword, getPasswordResetRequests, completePasswordReset
} from '../services/api'

export default function AdminDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState('prices')
  const [crops, setCrops] = useState([])
  const [markets, setMarkets] = useState([])
  const [prices, setPrices] = useState([])
  const [users, setUsers] = useState([])
  const [resetRequests, setResetRequests] = useState([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  // Search
  const [priceSearch, setPriceSearch] = useState('')
  const [userSearch, setUserSearch] = useState('')

  // Price form
  const [priceForm, setPriceForm] = useState({ crop: '', market: '', price: '', date: '' })
  const [editingPrice, setEditingPrice] = useState(null)
  const [editPriceForm, setEditPriceForm] = useState({ price: '', date: '' })

  // User form
  const [userForm, setUserForm] = useState({
    username: '', email: '', password: '', role: 'farmer', phone: '', location: ''
  })
  const [showAdminPassword, setShowAdminPassword] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [editUserForm, setEditUserForm] = useState({ role: '', phone: '', location: '' })
  const [resetingUser, setResetingUser] = useState(null)
  const [newPassword, setNewPassword] = useState('')
  const [showNewPassword, setShowNewPassword] = useState(false)

  // Reset requests
  const [resetPasswords, setResetPasswords] = useState({})
  const [showResetPasswords, setShowResetPasswords] = useState({})

  useEffect(() => {
    if (!user || user.role !== 'admin') navigate('/')
  }, [user, navigate])

  useEffect(() => {
    getCrops().then(r => setCrops(r.data))
    getMarkets().then(r => setMarkets(r.data))
    loadPrices()
    loadUsers()
    loadResetRequests()
  }, [])

  const loadPrices = async () => {
    const res = await getPrices()
    setPrices(res.data.slice(0, 100))
  }

  const loadUsers = async () => {
    const res = await getUsers()
    setUsers(res.data)
  }

  const loadResetRequests = async () => {
    const res = await getPasswordResetRequests()
    setResetRequests(res.data)
  }

  const showMessage = (msg) => {
    setMessage(msg)
    setTimeout(() => setMessage(''), 4000)
  }

  // Filtered data
  const filteredPrices = prices.filter(p =>
    p.crop_name?.toLowerCase().includes(priceSearch.toLowerCase()) ||
    p.market_name?.toLowerCase().includes(priceSearch.toLowerCase())
  )

  const filteredUsers = users.filter(u =>
    u.username?.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email?.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.role?.toLowerCase().includes(userSearch.toLowerCase())
  )

  // Price handlers
  const handleAddPrice = async e => {
    e.preventDefault()
    if (!priceForm.crop || !priceForm.market || !priceForm.price || !priceForm.date) {
      showMessage('❌ Please fill in all fields.')
      return
    }
    setLoading(true)
    try {
      await addPriceRecord({
        crop: priceForm.crop,
        market: priceForm.market,
        price: parseFloat(priceForm.price),
        date: priceForm.date,
      })
      showMessage('✅ Price record added successfully!')
      setPriceForm({ crop: '', market: '', price: '', date: '' })
      loadPrices()
    } catch {
      showMessage('❌ Failed to add price record.')
    } finally {
      setLoading(false)
    }
  }

  const handleDeletePrice = async (id) => {
    if (!window.confirm('Delete this price record?')) return
    try {
      await deletePriceRecord(id)
      showMessage('✅ Price record deleted.')
      loadPrices()
    } catch {
      showMessage('❌ Failed to delete.')
    }
  }

  const handleEditPrice = (p) => {
    setEditingPrice(p.id)
    setEditPriceForm({ price: p.price, date: p.date })
  }

  const handleSavePrice = async (id) => {
    try {
      await updatePriceRecord(id, {
        price: parseFloat(editPriceForm.price),
        date: editPriceForm.date,
      })
      showMessage('✅ Price record updated.')
      setEditingPrice(null)
      loadPrices()
    } catch {
      showMessage('❌ Failed to update.')
    }
  }

  // User handlers
  const handleAddUser = async e => {
    e.preventDefault()
    if (!userForm.username || !userForm.password) {
      showMessage('❌ Username and password are required.')
      return
    }
    setLoading(true)
    try {
      await createUser(userForm)
      showMessage('✅ User created successfully!')
      setUserForm({ username: '', email: '', password: '', role: 'farmer', phone: '', location: '' })
      loadUsers()
    } catch {
      showMessage('❌ Failed to create user. Username may already exist.')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete this user?')) return
    try {
      await deleteUser(id)
      showMessage('✅ User deleted.')
      loadUsers()
    } catch {
      showMessage('❌ Failed to delete user.')
    }
  }

  const handleEditUser = (u) => {
    setEditingUser(u.id)
    setEditUserForm({ role: u.role, phone: u.phone || '', location: u.location || '' })
  }

  const handleSaveUser = async (id) => {
    try {
      await updateUser(id, editUserForm)
      showMessage('✅ User updated.')
      setEditingUser(null)
      loadUsers()
    } catch {
      showMessage('❌ Failed to update user.')
    }
  }

  const handleResetPassword = async (id) => {
    if (newPassword.length < 8) {
      showMessage('❌ Password must be at least 8 characters.')
      return
    }
    try {
      await resetUserPassword(id, { new_password: newPassword })
      showMessage('✅ Password reset successfully.')
      setResetingUser(null)
      setNewPassword('')
    } catch {
      showMessage('❌ Failed to reset password.')
    }
  }

  const handleCompleteReset = async (id) => {
    const pwd = resetPasswords[id]
    if (!pwd || pwd.length < 8) {
      showMessage('❌ Password must be at least 8 characters.')
      return
    }
    try {
      await completePasswordReset(id, { new_password: pwd })
      showMessage('✅ Password reset successfully.')
      setResetPasswords({ ...resetPasswords, [id]: '' })
      loadResetRequests()
    } catch {
      showMessage('❌ Failed to reset password.')
    }
  }

  return (
    <div className="max-w-6xl mx-auto py-10 px-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-2">🛠️ Admin Dashboard</h1>
      <p className="text-gray-500 text-sm mb-6">Manage prices and users.</p>

      {message && (
        <div className={`mb-4 px-4 py-3 rounded text-sm font-medium ${
          message.startsWith('✅') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
        }`}>
          {message}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-8 flex-wrap">
        <button
          onClick={() => setActiveTab('prices')}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition ${
            activeTab === 'prices' ? 'bg-green-700 text-white' : 'bg-white text-gray-600 shadow hover:bg-gray-50'
          }`}
        >
          📊 Price Management
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition ${
            activeTab === 'users' ? 'bg-green-700 text-white' : 'bg-white text-gray-600 shadow hover:bg-gray-50'
          }`}
        >
          👥 User Management
        </button>
        <button
          onClick={() => { setActiveTab('requests'); loadResetRequests() }}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition relative ${
            activeTab === 'requests' ? 'bg-green-700 text-white' : 'bg-white text-gray-600 shadow hover:bg-gray-50'
          }`}
        >
          🔑 Reset Requests
          {resetRequests.length > 0 && (
            <span className="ml-2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
              {resetRequests.length}
            </span>
          )}
        </button>
      </div>

      {/* PRICES TAB */}
      {activeTab === 'prices' && (
        <>
          {/* Add Price Form */}
          <div className="bg-white rounded-xl shadow p-6 mb-8">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">➕ Add New Price Record</h2>
            <form onSubmit={handleAddPrice} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Crop</label>
                <select value={priceForm.crop}
                  onChange={e => setPriceForm({ ...priceForm, crop: e.target.value })}
                  className="w-full border rounded px-3 py-2 text-sm">
                  <option value="">Select Crop</option>
                  {crops.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Market</label>
                <select value={priceForm.market}
                  onChange={e => setPriceForm({ ...priceForm, market: e.target.value })}
                  className="w-full border rounded px-3 py-2 text-sm">
                  <option value="">Select Market</option>
                  {markets.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Price (TZS/kg)</label>
                <input type="number" step="0.01" value={priceForm.price}
                  onChange={e => setPriceForm({ ...priceForm, price: e.target.value })}
                  placeholder="e.g. 650"
                  className="w-full border rounded px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Date</label>
                <input type="date" value={priceForm.date}
                  onChange={e => setPriceForm({ ...priceForm, date: e.target.value })}
                  className="w-full border rounded px-3 py-2 text-sm" />
              </div>
              <div className="md:col-span-2">
                <button type="submit"
                  className="bg-green-700 text-white px-6 py-2 rounded hover:bg-green-800 transition text-sm">
                  {loading ? 'Saving...' : 'Add Price Record'}
                </button>
              </div>
            </form>
          </div>

          {/* Price Records Table */}
          <div className="bg-white rounded-xl shadow overflow-hidden">
            <div className="px-6 py-4 border-b flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
              <h2 className="text-lg font-semibold text-gray-700">
                📋 Price Records ({filteredPrices.length})
              </h2>
              <div className="relative w-full md:w-72">
                <input
                  type="text"
                  placeholder="Search by crop or market..."
                  value={priceSearch}
                  onChange={e => setPriceSearch(e.target.value)}
                  className="w-full border rounded-lg px-4 py-2 text-sm pr-10 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-green-700 text-white">
                  <tr>
                    <th className="px-4 py-3 text-left">Date</th>
                    <th className="px-4 py-3 text-left">Crop</th>
                    <th className="px-4 py-3 text-left">Market</th>
                    <th className="px-4 py-3 text-left">Price (TZS/kg)</th>
                    <th className="px-4 py-3 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPrices.length > 0 ? filteredPrices.map((p, i) => (
                    <tr key={p.id} className={i % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                      <td className="px-4 py-3">
                        {editingPrice === p.id
                          ? <input type="date" value={editPriceForm.date}
                              onChange={e => setEditPriceForm({ ...editPriceForm, date: e.target.value })}
                              className="border rounded px-2 py-1 text-xs w-32" />
                          : p.date}
                      </td>
                      <td className="px-4 py-3">{p.crop_name}</td>
                      <td className="px-4 py-3">{p.market_name}</td>
                      <td className="px-4 py-3 font-medium text-green-700">
                        {editingPrice === p.id
                          ? <input type="number" step="0.01" value={editPriceForm.price}
                              onChange={e => setEditPriceForm({ ...editPriceForm, price: e.target.value })}
                              className="border rounded px-2 py-1 text-xs w-24" />
                          : `${p.price} TZS`}
                      </td>
                      <td className="px-4 py-3">
                        {editingPrice === p.id ? (
                          <div className="flex gap-2">
                            <button onClick={() => handleSavePrice(p.id)}
                              className="text-green-600 hover:text-green-800 text-xs font-medium">Save</button>
                            <button onClick={() => setEditingPrice(null)}
                              className="text-gray-500 hover:text-gray-700 text-xs font-medium">Cancel</button>
                          </div>
                        ) : (
                          <div className="flex gap-2">
                            <button onClick={() => handleEditPrice(p)}
                              className="text-blue-500 hover:text-blue-700 text-xs font-medium">Edit</button>
                            <button onClick={() => handleDeletePrice(p.id)}
                              className="text-red-500 hover:text-red-700 text.xs font-medium">Delete</button>
                          </div>
                        )}
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan="5" className="text-center py-8 text-gray-400">
                        No results found for "{priceSearch}"
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* USERS TAB */}
      {activeTab === 'users' && (
        <>
          {/* Add User Form */}
          <div className="bg-white rounded-xl shadow p-6 mb-8">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">➕ Add New User</h2>
            <form onSubmit={handleAddUser} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Username</label>
                <input type="text" value={userForm.username}
                  onChange={e => setUserForm({ ...userForm, username: e.target.value })}
                  className="w-full border rounded px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Email</label>
                <input type="email" value={userForm.email}
                  onChange={e => setUserForm({ ...userForm, email: e.target.value })}
                  className="w-full border rounded px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Password</label>
                <div className="relative">
                  <input
                    type={showAdminPassword ? 'text' : 'password'}
                    value={userForm.password}
                    onChange={e => setUserForm({ ...userForm, password: e.target.value })}
                    className="w-full border rounded px-3 py-2 text-sm pr-20"
                  />
                  <button type="button"
                    onClick={() => setShowAdminPassword(!showAdminPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs">
                    {showAdminPassword ? '🙈 Hide' : '👁️ Show'}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Role</label>
                <select value={userForm.role}
                  onChange={e => setUserForm({ ...userForm, role: e.target.value })}
                  className="w-full border rounded px-3 py-2 text-sm">
                  <option value="farmer">Farmer</option>
                  <option value="trader">Trader</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Phone</label>
                <input type="text" value={userForm.phone}
                  onChange={e => setUserForm({ ...userForm, phone: e.target.value })}
                  className="w-full border rounded px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Location</label>
                <input type="text" value={userForm.location}
                  onChange={e => setUserForm({ ...userForm, location: e.target.value })}
                  className="w-full border rounded px-3 py-2 text-sm" />
              </div>
              <div className="md:col-span-2">
                <button type="submit"
                  className="bg-green-700 text-white px-6 py-2 rounded hover:bg-green-800 transition text-sm">
                  {loading ? 'Creating...' : 'Create User'}
                </button>
              </div>
            </form>
          </div>

          {/* Users Table */}
          <div className="bg-white rounded-xl shadow overflow-hidden">
            <div className="px-6 py-4 border-b flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
              <h2 className="text-lg font-semibold text-gray-700">
                👥 All Users ({filteredUsers.length})
              </h2>
              <div className="relative w-full md:w-72">
                <input
                  type="text"
                  placeholder="Search by username, email or role..."
                  value={userSearch}
                  onChange={e => setUserSearch(e.target.value)}
                  className="w-full border rounded-lg px-4 py-2 text-sm pr-10 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-green-700 text-white">
                  <tr>
                    <th className="px-4 py-3 text-left">Username</th>
                    <th className="px-4 py-3 text-left">Email</th>
                    <th className="px-4 py-3 text-left">Role</th>
                    <th className="px-4 py-3 text-left">Phone</th>
                    <th className="px-4 py-3 text-left">Location</th>
                    <th className="px-4 py-3 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length > 0 ? filteredUsers.map((u, i) => (
                    <tr key={u.id} className={i % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                      <td className="px-4 py-3 font-medium">{u.username}</td>
                      <td className="px-4 py-3">{u.email || '-'}</td>
                      <td className="px-4 py-3">
                        {editingUser === u.id
                          ? <select value={editUserForm.role}
                              onChange={e => setEditUserForm({ ...editUserForm, role: e.target.value })}
                              className="border rounded px-2 py-1 text-xs">
                              <option value="farmer">Farmer</option>
                              <option value="trader">Trader</option>
                              <option value="admin">Admin</option>
                            </select>
                          : <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              u.role === 'admin' ? 'bg-red-100 text-red-600' :
                              u.role === 'trader' ? 'bg-blue-100 text-blue-600' :
                              'bg-green-100 text-green-600'}`}>
                              {u.role}
                            </span>
                        }
                      </td>
                      <td className="px-4 py-3">
                        {editingUser === u.id
                          ? <input type="text" value={editUserForm.phone}
                              onChange={e => setEditUserForm({ ...editUserForm, phone: e.target.value })}
                              className="border rounded px-2 py-1 text-xs w-28" />
                          : u.phone || '-'}
                      </td>
                      <td className="px-4 py-3">
                        {editingUser === u.id
                          ? <input type="text" value={editUserForm.location}
                              onChange={e => setEditUserForm({ ...editUserForm, location: e.target.value })}
                              className="border rounded px-2 py-1 text-xs w-28" />
                          : u.location || '-'}
                      </td>
                      <td className="px-4 py-3">
                        {editingUser === u.id ? (
                          <div className="flex gap-2">
                            <button onClick={() => handleSaveUser(u.id)}
                              className="text-green-600 hover:text-green-800 text-xs font-medium">Save</button>
                            <button onClick={() => setEditingUser(null)}
                              className="text-gray-500 hover:text-gray-700 text-xs font-medium">Cancel</button>
                          </div>
                        ) : resetingUser === u.id ? (
                          <div className="flex flex-col gap-1">
                            <div className="relative">
                              <input
                                type={showNewPassword ? 'text' : 'password'}
                                placeholder="New password"
                                value={newPassword}
                                onChange={e => setNewPassword(e.target.value)}
                                className="border rounded px-2 py-1 text-xs w-36 pr-8"
                              />
                              <button type="button"
                                onClick={() => setShowNewPassword(!showNewPassword)}
                                className="absolute right-1 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
                                {showNewPassword ? '🙈' : '👁️'}
                              </button>
                            </div>
                            <div className="flex gap-1">
                              <button onClick={() => handleResetPassword(u.id)}
                                className="text-green-600 hover:text-green-800 text-xs font-medium">Save</button>
                              <button onClick={() => { setResetingUser(null); setNewPassword('') }}
                                className="text-gray-500 hover:text-gray-700 text-xs font-medium">Cancel</button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex gap-2 flex-wrap">
                            <button onClick={() => handleEditUser(u)}
                              className="text-blue-500 hover:text-blue-700 text-xs font-medium">Edit</button>
                            <button onClick={() => handleDeleteUser(u.id)}
                              className="text-red-500 hover:text-red-700 text-xs font-medium">Delete</button>
                          </div>
                        )}
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan="6" className="text-center py-8 text-gray-400">
                        No users found for "{userSearch}"
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* RESET REQUESTS TAB */}
      {activeTab === 'requests' && (
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <div className="px-6 py-4 border-b">
            <h2 className="text-lg font-semibold text-gray-700">
              🔑 Pending Password Reset Requests ({resetRequests.length})
            </h2>
          </div>
          {resetRequests.length === 0 ? (
            <p className="text-gray-500 text-center py-10">No pending reset requests.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-green-700 text-white">
                  <tr>
                    <th className="px-4 py-3 text-left">Username</th>
                    <th className="px-4 py-3 text-left">Email</th>
                    <th className="px-4 py-3 text-left">Requested At</th>
                    <th className="px-4 py-3 text-left">New Password</th>
                    <th className="px-4 py-3 text-left">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {resetRequests.map((r, i) => (
                    <tr key={r.id} className={i % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                      <td className="px-4 py-3 font-medium">{r.username}</td>
                      <td className="px-4 py-3">{r.email || '-'}</td>
                      <td className="px-4 py-3 text-gray-500">
                        {new Date(r.requested_at).toLocaleString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className="relative">
                          <input
                            type={showResetPasswords[r.id] ? 'text' : 'password'}
                            placeholder="New password (min 8)"
                            value={resetPasswords[r.id] || ''}
                            onChange={e => setResetPasswords({ ...resetPasswords, [r.id]: e.target.value })}
                            className="border rounded px-2 py-1 text-xs w-40 pr-8"
                          />
                          <button type="button"
                            onClick={() => setShowResetPasswords({ ...showResetPasswords, [r.id]: !showResetPasswords[r.id] })}
                            className="absolute right-1 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
                            {showResetPasswords[r.id] ? '🙈' : '👁️'}
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleCompleteReset(r.id)}
                          className="bg-green-700 text-white px-3 py-1 rounded text-xs hover:bg-green-800 transition">
                          Reset & Close
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}