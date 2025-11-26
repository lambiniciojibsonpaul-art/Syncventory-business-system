import { useState } from 'react'

const Settings = ({ currency, setCurrency, onLogout, setProducts, setSales, setOrders, setPendingSales, setPendingOrders, currentUser }) => {
  const [activeTab, setActiveTab] = useState('profile')
  const [showResetModal, setShowResetModal] = useState(false)
  const [showSignOutModal, setShowSignOutModal] = useState(false)
  const [resetPassword, setResetPassword] = useState('')
  const [profile, setProfile] = useState({
    name: 'Admin User',
    email: 'admin@jpl15.com',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [businessInfo, setBusinessInfo] = useState({
    companyName: 'JPL15 Management',
    address: '123 Business Street, Manila, Philippines',
    phone: '+63 912 345 6789',
    email: 'contact@jpl15.com',
    taxId: 'TIN-123-456-789',
    registrationNumber: 'BRN-2025-001',
    logoUrl: ''
  })
  const [preferences, setPreferences] = useState({
    currency: 'USD',
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12hr',
    numberFormat: '1,000.00',
    itemsPerPage: 10
  })
  const [inventorySettings, setInventorySettings] = useState(() => {
    const saved = localStorage.getItem('inventorySettings')
    return saved ? JSON.parse(saved) : {
      lowStockThreshold: 10,
      autoReorder: false,
      reorderQuantity: 50,
      stockAlerts: true,
      alertEmail: 'admin@jpl15.com'
    }
  })
  const [securitySettings, setSecuritySettings] = useState({
    twoFactorAuth: false,
    sessionTimeout: 30,
    loginHistory: [
      { id: 1, date: '2025-11-24', time: '10:30 AM', device: 'Windows PC', location: 'Manila, Philippines', status: 'Success' },
      { id: 2, date: '2025-11-23', time: '2:45 PM', device: 'Mobile Device', location: 'Manila, Philippines', status: 'Success' },
      { id: 3, date: '2025-11-22', time: '9:15 AM', device: 'Windows PC', location: 'Manila, Philippines', status: 'Success' },
    ]
  })

  const currencies = ['USD', 'PHP', 'EUR', 'GBP', 'JPY', 'CNY', 'AUD', 'CAD']
  
  const handleBusinessInfoChange = (field, value) => {
    setBusinessInfo(prev => ({ ...prev, [field]: value }))
  }

  const handleLogoUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setBusinessInfo(prev => ({ ...prev, logoUrl: reader.result }))
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSaveBusinessInfo = () => {
    localStorage.setItem('businessInfo', JSON.stringify(businessInfo))
    alert('Business information saved successfully!')
  }

  const handleInventorySettingChange = (field, value) => {
    setInventorySettings(prev => ({ ...prev, [field]: value }))
  }
  
  const handleSaveInventorySettings = () => {
    localStorage.setItem('inventorySettings', JSON.stringify(inventorySettings))
    alert('Inventory settings saved successfully!')
  }

  const handleSecuritySettingChange = (field, value) => {
    setSecuritySettings(prev => ({ ...prev, [field]: value }))
  }
  
  const handleSaveSecuritySettings = () => {
    localStorage.setItem('securitySettings', JSON.stringify(securitySettings))
    alert('Security settings saved successfully!')
  }
  
  const handleProfileChange = (field, value) => {
    setProfile(prev => ({ ...prev, [field]: value }))
  }

  const handlePreferenceChange = (field, value) => {
    setPreferences(prev => ({ ...prev, [field]: value }))
  }

  const handleSaveProfile = () => {
    if (profile.newPassword && profile.newPassword !== profile.confirmPassword) {
      alert('New passwords do not match!')
      return
    }
    alert('Profile updated successfully!')
    setProfile(prev => ({
      ...prev,
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    }))
  }

  const handleSavePreferences = () => {
    localStorage.setItem('preferences', JSON.stringify(preferences))
    if (setCurrency) {
      setCurrency(preferences.currency)
    }
    alert('Preferences saved successfully! Currency updated.')
  }

  const handleSignOut = () => {
    setShowSignOutModal(true)
  }

  const confirmSignOut = () => {
    setShowSignOutModal(false)
    if (onLogout) {
      onLogout()
    }
  }

  const handleResetData = () => {
    if (resetPassword !== 'admin123') {
      alert('Incorrect password!')
      setResetPassword('')
      return
    }

    // Clear all data from localStorage
    if (currentUser) {
      localStorage.removeItem(`${currentUser.email}_products`)
      localStorage.removeItem(`${currentUser.email}_sales`)
      localStorage.removeItem(`${currentUser.email}_orders`)
      localStorage.removeItem(`${currentUser.email}_pendingSales`)
      localStorage.removeItem(`${currentUser.email}_pendingOrders`)
    }

    // Clear state
    setProducts([])
    setSales([])
    setOrders([])
    setPendingSales([])
    setPendingOrders([])

    // Close modal and reset password
    setShowResetModal(false)
    setResetPassword('')
    alert('All data has been reset successfully!')
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Settings</h1>
        <p className="text-gray-600">Manage your account and preferences.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Tabs */}
        <div className="border-b border-gray-200">
          <div className="flex">
            <button
              onClick={() => setActiveTab('profile')}
              className={`px-6 py-4 text-sm font-medium transition-colors ${
                activeTab === 'profile'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              👤 Profile
            </button>
            <button
              onClick={() => setActiveTab('business')}
              className={`px-6 py-4 text-sm font-medium transition-colors ${
                activeTab === 'business'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              🏢 Business Info
            </button>
            <button
              onClick={() => setActiveTab('preferences')}
              className={`px-6 py-4 text-sm font-medium transition-colors ${
                activeTab === 'preferences'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              ⚙️ Preferences
            </button>
            <button
              onClick={() => setActiveTab('inventory')}
              className={`px-6 py-4 text-sm font-medium transition-colors ${
                activeTab === 'inventory'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              📦 Inventory
            </button>
            <button
              onClick={() => setActiveTab('security')}
              className={`px-6 py-4 text-sm font-medium transition-colors ${
                activeTab === 'security'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              🔒 Security
            </button>
            <button
              onClick={() => setActiveTab('signout')}
              className={`px-6 py-4 text-sm font-medium transition-colors ${
                activeTab === 'signout'
                  ? 'border-b-2 border-red-600 text-red-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              🚪 Sign Out
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="max-w-2xl">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Profile Information</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Name
                  </label>
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) => handleProfileChange('name', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(e) => handleProfileChange('email', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="pt-4 border-t">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Change Password</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Current Password
                      </label>
                      <input
                        type="password"
                        value={profile.currentPassword}
                        onChange={(e) => handleProfileChange('currentPassword', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter current password"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        New Password
                      </label>
                      <input
                        type="password"
                        value={profile.newPassword}
                        onChange={(e) => handleProfileChange('newPassword', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter new password"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        value={profile.confirmPassword}
                        onChange={(e) => handleProfileChange('confirmPassword', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Confirm new password"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    onClick={handleSaveProfile}
                    className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-md transition-shadow"
                  >
                    Save Profile
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Business Information Tab */}
          {activeTab === 'business' && (
            <div className="max-w-2xl">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Business Information</h2>
              
              <div className="space-y-6">
                {/* Logo Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Company Logo
                  </label>
                  <div className="flex items-center gap-4">
                    {businessInfo.logoUrl ? (
                      <img 
                        src={businessInfo.logoUrl} 
                        alt="Company Logo" 
                        className="w-24 h-24 object-cover rounded-lg border-2 border-gray-300"
                      />
                    ) : (
                      <div className="w-24 h-24 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center">
                        <span className="text-gray-400 text-xs">No Logo</span>
                      </div>
                    )}
                    <div className="flex-1">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="hidden"
                        id="logo-upload"
                      />
                      <label
                        htmlFor="logo-upload"
                        className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer transition-colors"
                      >
                        Upload Logo
                      </label>
                      <p className="mt-2 text-sm text-gray-500">
                        PNG, JPG or GIF (max. 2MB)
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Company Name
                  </label>
                  <input
                    type="text"
                    value={businessInfo.companyName}
                    onChange={(e) => handleBusinessInfoChange('companyName', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter company name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Business Address
                  </label>
                  <textarea
                    value={businessInfo.address}
                    onChange={(e) => handleBusinessInfoChange('address', e.target.value)}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter business address"
                  />
                </div>

                <div className="pt-6 border-t">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={businessInfo.phone}
                        onChange={(e) => handleBusinessInfoChange('phone', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="+63 912 345 6789"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={businessInfo.email}
                        onChange={(e) => handleBusinessInfoChange('email', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="contact@company.com"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Legal Information</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tax ID / TIN
                      </label>
                      <input
                        type="text"
                        value={businessInfo.taxId}
                        onChange={(e) => handleBusinessInfoChange('taxId', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="TIN-123-456-789"
                      />
                      <p className="mt-2 text-sm text-gray-500">
                        Tax Identification Number
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Business Registration Number
                      </label>
                      <input
                        type="text"
                        value={businessInfo.registrationNumber}
                        onChange={(e) => handleBusinessInfoChange('registrationNumber', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="BRN-2025-001"
                      />
                      <p className="mt-2 text-sm text-gray-500">
                        Official business registration number
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    onClick={handleSaveBusinessInfo}
                    className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-md transition-shadow"
                  >
                    Save Business Information
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Preferences Tab */}
          {activeTab === 'preferences' && (
            <div className="max-w-2xl">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Preferences</h2>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Currency
                  </label>
                  <select
                    value={preferences.currency}
                    onChange={(e) => handlePreferenceChange('currency', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {currencies.map((currency) => (
                      <option key={currency} value={currency}>
                        {currency} {currency === 'USD' ? '($)' : currency === 'PHP' ? '(₱)' : currency === 'EUR' ? '(€)' : currency === 'GBP' ? '(£)' : currency === 'JPY' ? '(¥)' : ''}
                      </option>
                    ))}
                  </select>
                  <p className="mt-2 text-sm text-gray-500">
                    Selected: {preferences.currency}
                  </p>
                </div>

                <div className="pt-6 border-t">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Display Preferences</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Items Per Page (Tables)
                      </label>
                      <select
                        value={preferences.itemsPerPage}
                        onChange={(e) => handlePreferenceChange('itemsPerPage', parseInt(e.target.value))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value={5}>5 items</option>
                        <option value={10}>10 items</option>
                        <option value={20}>20 items</option>
                        <option value={50}>50 items</option>
                        <option value={100}>100 items</option>
                      </select>
                      <p className="mt-2 text-sm text-gray-500">
                        Number of rows to display per page in data tables
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    onClick={handleSavePreferences}
                    className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-md transition-shadow"
                  >
                    Save Preferences
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Inventory Settings Tab */}
          {activeTab === 'inventory' && (
            <div className="max-w-2xl">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Inventory Settings</h2>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Low Stock Threshold
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={inventorySettings.lowStockThreshold}
                    onChange={(e) => handleInventorySettingChange('lowStockThreshold', parseInt(e.target.value) || 0)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="10"
                  />
                  <p className="mt-2 text-sm text-gray-500">
                    Default minimum stock level before low stock warning
                  </p>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Auto-Reorder
                    </label>
                    <p className="text-sm text-gray-500">
                      Automatically create orders when stock falls below threshold
                    </p>
                  </div>
                  <button
                    onClick={() => handleInventorySettingChange('autoReorder', !inventorySettings.autoReorder)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      inventorySettings.autoReorder ? 'bg-blue-600' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        inventorySettings.autoReorder ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {inventorySettings.autoReorder && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Reorder Quantity
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={inventorySettings.reorderQuantity}
                      onChange={(e) => handleInventorySettingChange('reorderQuantity', parseInt(e.target.value) || 1)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="50"
                    />
                    <p className="mt-2 text-sm text-gray-500">
                      Default quantity to order when auto-reorder is triggered
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Stock Alerts
                    </label>
                    <p className="text-sm text-gray-500">
                      Receive notifications for low stock items
                    </p>
                  </div>
                  <button
                    onClick={() => handleInventorySettingChange('stockAlerts', !inventorySettings.stockAlerts)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      inventorySettings.stockAlerts ? 'bg-blue-600' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        inventorySettings.stockAlerts ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {inventorySettings.stockAlerts && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Alert Email
                    </label>
                    <input
                      type="email"
                      value={inventorySettings.alertEmail}
                      onChange={(e) => handleInventorySettingChange('alertEmail', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="admin@jpl15.com"
                    />
                    <p className="mt-2 text-sm text-gray-500">
                      Email address to receive stock alert notifications
                    </p>
                  </div>
                )}

                <div className="pt-4 flex gap-4">
                  <button
                    onClick={handleSaveInventorySettings}
                    className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-md transition-shadow"
                  >
                    Save Inventory Settings
                  </button>
                </div>

                {/* Reset All Data Section */}
                <div className="pt-6 border-t border-gray-200">
                  <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-red-900 mb-2">Danger Zone</h3>
                    <p className="text-sm text-red-700 mb-4">
                      This action will permanently delete all products, sales, and orders. This cannot be undone.
                    </p>
                    <button
                      onClick={() => setShowResetModal(true)}
                      className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                      Reset All Data
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Security Settings Tab */}
          {activeTab === 'security' && (
            <div className="max-w-2xl">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Security Settings</h2>
              
              <div className="space-y-6">
                {/* Two-Factor Authentication */}
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Two-Factor Authentication
                    </label>
                    <p className="text-sm text-gray-500">
                      Add an extra layer of security to your account
                    </p>
                  </div>
                  <button
                    onClick={() => handleSecuritySettingChange('twoFactorAuth', !securitySettings.twoFactorAuth)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      securitySettings.twoFactorAuth ? 'bg-blue-600' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        securitySettings.twoFactorAuth ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {/* Session Timeout */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Session Timeout Duration
                  </label>
                  <select
                    value={securitySettings.sessionTimeout}
                    onChange={(e) => handleSecuritySettingChange('sessionTimeout', parseInt(e.target.value))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value={15}>15 minutes</option>
                    <option value={30}>30 minutes</option>
                    <option value={60}>1 hour</option>
                    <option value={120}>2 hours</option>
                    <option value={240}>4 hours</option>
                    <option value={480}>8 hours</option>
                  </select>
                  <p className="mt-2 text-sm text-gray-500">
                    Automatically log out after this period of inactivity
                  </p>
                </div>

                {/* Login History */}
                <div className="pt-6 border-t">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Login History / Activity Log</h3>
                  
                  <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Device</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {securitySettings.loginHistory.map((log) => (
                          <tr key={log.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">{log.date}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{log.time}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{log.device}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{log.location}</td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <span className={`px-2 py-1 text-xs rounded-full ${
                                log.status === 'Success' 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {log.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="mt-3 text-sm text-gray-500">
                    Recent login attempts and session activity for your account
                  </p>
                </div>

                <div className="pt-4">
                  <button
                    onClick={handleSaveSecuritySettings}
                    className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-md transition-shadow"
                  >
                    Save Security Settings
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Sign Out Tab */}
          {activeTab === 'signout' && (
            <div className="max-w-2xl">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Sign Out</h2>
              
              <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                <div className="flex items-start gap-4">
                  <div className="text-4xl">⚠️</div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-red-900 mb-2">
                      Are you sure you want to sign out?
                    </h3>
                    <p className="text-red-700 mb-4">
                      You will be logged out of your account and redirected to the login page.
                    </p>
                    <button
                      onClick={handleSignOut}
                      className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sign Out Confirmation Modal */}
      {showSignOutModal && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <div className="flex items-start gap-4 mb-6">
              <div className="text-4xl">⚠️</div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  Sign Out Confirmation
                </h3>
                <p className="text-gray-700 text-sm">
                  Are you sure you want to sign out? You will be logged out of your account and redirected to the login page.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowSignOutModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmSignOut}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Data Confirmation Modal */}
      {showResetModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-start gap-4 mb-6">
              <div className="text-4xl">🔴</div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-red-900 mb-2">
                  Confirm Data Reset
                </h3>
                <p className="text-red-700 text-sm">
                  This will permanently delete all products, sales, and orders from the dashboard. This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Enter Password to Confirm
              </label>
              <input
                type="password"
                value={resetPassword}
                onChange={(e) => setResetPassword(e.target.value)}
                placeholder="Enter admin123"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                autoFocus
              />
              <p className="mt-2 text-xs text-gray-500">
                Password: admin123
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowResetModal(false)
                  setResetPassword('')
                }}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleResetData}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Reset All Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Settings
