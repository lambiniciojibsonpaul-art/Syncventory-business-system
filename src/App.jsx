import { useState, useEffect } from 'react'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Inventory from './pages/Inventory'
import Sales from './pages/Sales'
import Settings from './pages/Settings'
import Auth from './pages/Auth'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)
  const [activePage, setActivePage] = useState('Dashboard')
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  // Centralized state for products, sales, and orders
  const [products, setProducts] = useState([])
  const [sales, setSales] = useState([])
  const [orders, setOrders] = useState([])
  const [pendingSales, setPendingSales] = useState([])
  const [pendingOrders, setPendingOrders] = useState([])

  // Check if user is already logged in
  useEffect(() => {
    const user = localStorage.getItem('currentUser')
    if (user) {
      setCurrentUser(JSON.parse(user))
      setIsAuthenticated(true)
    }
  }, [])

  // Load user-specific data when authenticated
  useEffect(() => {
    if (isAuthenticated && currentUser) {
      const userProducts = localStorage.getItem(`${currentUser.email}_products`)
      const userSales = localStorage.getItem(`${currentUser.email}_sales`)
      const userOrders = localStorage.getItem(`${currentUser.email}_orders`)
      const userPendingSales = localStorage.getItem(`${currentUser.email}_pendingSales`)
      const userPendingOrders = localStorage.getItem(`${currentUser.email}_pendingOrders`)

      if (userProducts) setProducts(JSON.parse(userProducts))
      if (userSales) setSales(JSON.parse(userSales))
      if (userOrders) setOrders(JSON.parse(userOrders))
      if (userPendingSales) setPendingSales(JSON.parse(userPendingSales))
      if (userPendingOrders) setPendingOrders(JSON.parse(userPendingOrders))
    }
  }, [isAuthenticated, currentUser])

  // Save products to localStorage whenever they change
  useEffect(() => {
    if (isAuthenticated && currentUser) {
      localStorage.setItem(`${currentUser.email}_products`, JSON.stringify(products))
    }
  }, [products, isAuthenticated, currentUser])

  // Save sales to localStorage whenever they change
  useEffect(() => {
    if (isAuthenticated && currentUser) {
      localStorage.setItem(`${currentUser.email}_sales`, JSON.stringify(sales))
    }
  }, [sales, isAuthenticated, currentUser])

  // Save orders to localStorage whenever they change
  useEffect(() => {
    if (isAuthenticated && currentUser) {
      localStorage.setItem(`${currentUser.email}_orders`, JSON.stringify(orders))
    }
  }, [orders, isAuthenticated, currentUser])

  // Save pending sales to localStorage whenever they change
  useEffect(() => {
    if (isAuthenticated && currentUser) {
      localStorage.setItem(`${currentUser.email}_pendingSales`, JSON.stringify(pendingSales))
    }
  }, [pendingSales, isAuthenticated, currentUser])

  // Save pending orders to localStorage whenever they change
  useEffect(() => {
    if (isAuthenticated && currentUser) {
      localStorage.setItem(`${currentUser.email}_pendingOrders`, JSON.stringify(pendingOrders))
    }
  }, [pendingOrders, isAuthenticated, currentUser])

  // Load currency from settings
  const loadCurrency = () => {
    const savedPrefs = localStorage.getItem('preferences')
    if (savedPrefs) {
      const prefs = JSON.parse(savedPrefs)
      return prefs.currency || 'USD'
    }
    return 'USD'
  }

  const [currency, setCurrency] = useState(loadCurrency())

  // Currency formatter function
  const formatCurrency = (amount) => {
    const symbols = {
      USD: '$',
      PHP: '₱',
      EUR: '€',
      GBP: '£',
      JPY: '¥',
      CNY: '¥',
      AUD: 'A$',
      CAD: 'C$'
    }
    return `${symbols[currency] || '$'}${parseFloat(amount).toFixed(2)}`
  }

  // Function to update product stock (positive = increase, negative = decrease)
  const updateProductStock = (productName, quantityChange) => {
    setProducts(prev => prev.map(product => 
      product.name === productName 
        ? { ...product, stock: Math.max(0, product.stock + quantityChange) }
        : product
    ))
  }

  // Check for auto-reorder when products change
  useEffect(() => {
    if (!isAuthenticated || !currentUser || products.length === 0) return

    const inventorySettings = localStorage.getItem('inventorySettings')
    if (!inventorySettings) return

    const settings = JSON.parse(inventorySettings)
    if (!settings.autoReorder) return

    const lowStockThreshold = settings.lowStockThreshold || 10
    const reorderQuantity = settings.reorderQuantity || 50

    // Find products that need reordering
    const productsNeedingReorder = products.filter(p => p.stock <= lowStockThreshold && p.stock >= 0)

    if (productsNeedingReorder.length === 0) return

    // Check if we already have pending orders for these products
    const existingPendingProducts = pendingOrders.map(order => 
      order.description === 'Auto-Reorder' ? order.items[0].product : null
    ).filter(Boolean)

    // Create auto-reorder for products that don't have pending orders
    const newAutoOrders = productsNeedingReorder
      .filter(product => !existingPendingProducts.includes(product.name))
      .map((product, index) => ({
        id: pendingOrders.length + orders.length + index + 1,
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString(),
        items: [{ product: product.name, quantity: reorderQuantity, price: product.costPrice }],
        description: 'Auto-Reorder',
        total: product.costPrice * reorderQuantity,
        status: 'Pending Delivery'
      }))

    if (newAutoOrders.length > 0) {
      setPendingOrders(prev => [...newAutoOrders, ...prev])
    }
  }, [products, isAuthenticated, currentUser])

  // Function to add new product
  const addProduct = (newProduct) => {
    setProducts(prev => [...prev, { ...newProduct, id: prev.length + 1 }])
  }

  // Get low stock threshold from settings
  const getLowStockThreshold = () => {
    const saved = localStorage.getItem('inventorySettings')
    return saved ? JSON.parse(saved).lowStockThreshold : 10
  }

  // Get low stock products
  const lowStockProducts = products.filter(p => p.stock <= getLowStockThreshold() && p.stock > 0)

  const renderPage = () => {
    const closeSidebar = () => setIsSidebarOpen(false)
    
    switch (activePage) {
      case 'Dashboard':
        return <Dashboard 
          closeSidebar={closeSidebar} 
          products={products}
          sales={sales}
          orders={orders}
          lowStockProducts={lowStockProducts}
          currency={currency}
          formatCurrency={formatCurrency}
        />
      case 'Inventory':
        return <Inventory 
          closeSidebar={closeSidebar} 
          products={products}
          setProducts={setProducts}
          addProduct={addProduct}
          currency={currency}
          formatCurrency={formatCurrency}
        />
      case 'Sales':
        return <Sales 
          closeSidebar={closeSidebar} 
          products={products}
          updateProductStock={updateProductStock}
          sales={sales}
          setSales={setSales}
          orders={orders}
          setOrders={setOrders}
          pendingSales={pendingSales}
          setPendingSales={setPendingSales}
          pendingOrders={pendingOrders}
          setPendingOrders={setPendingOrders}
          currency={currency}
          formatCurrency={formatCurrency}
        />
      case 'Settings':
        return <Settings 
          closeSidebar={closeSidebar} 
          currency={currency}
          setCurrency={setCurrency}
          onLogout={handleLogout}
          setProducts={setProducts}
          setSales={setSales}
          setOrders={setOrders}
          setPendingSales={setPendingSales}
          setPendingOrders={setPendingOrders}
          currentUser={currentUser}
        />
      default:
        return <Dashboard 
          closeSidebar={closeSidebar} 
          products={products}
          sales={sales}
          orders={orders}
          lowStockProducts={lowStockProducts}
          currency={currency}
          formatCurrency={formatCurrency}
        />
    }
  }

  const handlePageChange = (page) => {
    setActivePage(page)
    setIsSidebarOpen(false)
  }

  const handleLogin = (user) => {
    setCurrentUser(user)
    setIsAuthenticated(true)
  }

  const handleLogout = () => {
    localStorage.removeItem('currentUser')
    setCurrentUser(null)
    setIsAuthenticated(false)
    setActivePage('Dashboard')
    // Clear data states (but keep in localStorage for next login)
    setProducts([])
    setSales([])
    setOrders([])
    setPendingSales([])
    setPendingOrders([])
  }

  // Show auth page if not authenticated
  if (!isAuthenticated) {
    return <Auth onLogin={handleLogin} />
  }

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm z-50">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center space-x-3">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Sales and Inventory Management
            </h1>
          </div>
          <div className="flex items-center space-x-3">
            <div className="hidden md:flex items-center space-x-2 mr-4">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-bold">{currentUser?.name?.charAt(0).toUpperCase()}</span>
              </div>
              <span className="text-sm text-gray-700">{currentUser?.name}</span>
            </div>
            <button 
              className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors" 
              aria-label="Notifications"
            >
              <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <button 
              className="md:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors" 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              aria-label="Toggle menu"
            >
              <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <Sidebar 
          activePage={activePage} 
          setActivePage={handlePageChange}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />
        <main className="flex-1 overflow-y-auto bg-gray-50">
          <div className="max-w-7xl mx-auto p-6 md:p-8">
            {renderPage()}
          </div>
        </main>
      </div>
    </div>
  )
}

export default App
