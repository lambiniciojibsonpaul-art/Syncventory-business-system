import { useState } from 'react'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Inventory from './pages/Inventory'
import Sales from './pages/Sales'
import Settings from './pages/Settings'

function App() {
  const [activePage, setActivePage] = useState('Dashboard')
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  // Centralized state for products, sales, and orders
  const [products, setProducts] = useState([
    { id: 1, name: 'Sample Product 1', sku: 'SKU-001', description: 'High-quality product with excellent features', price: 299.99, costPrice: 200, category: 'Electronics', stock: 45, minStock: 10, image: 'https://via.placeholder.com/150' },
    { id: 2, name: 'Sample Product 2', sku: 'SKU-002', description: 'Premium quality with modern design', price: 149.99, costPrice: 100, category: 'Accessories', stock: 120, minStock: 20, image: 'https://via.placeholder.com/150' },
    { id: 3, name: 'Sample Product 3', sku: 'SKU-003', description: 'Best seller with great customer reviews', price: 499.99, costPrice: 350, category: 'Electronics', stock: 30, minStock: 15, image: 'https://via.placeholder.com/150' },
    { id: 4, name: 'Sample Product 4', sku: 'SKU-004', description: 'Affordable and reliable for everyday use', price: 79.99, costPrice: 50, category: 'Home & Garden', stock: 200, minStock: 50, image: 'https://via.placeholder.com/150' },
    { id: 5, name: 'Sample Product 5', sku: 'SKU-005', description: 'Professional grade with warranty', price: 899.99, costPrice: 600, category: 'Electronics', stock: 15, minStock: 10, image: 'https://via.placeholder.com/150' },
    { id: 6, name: 'Sample Product 6', sku: 'SKU-006', description: 'Compact design with powerful performance', price: 199.99, costPrice: 130, category: 'Accessories', stock: 80, minStock: 25, image: 'https://via.placeholder.com/150' },
  ])

  const [sales, setSales] = useState([])
  const [orders, setOrders] = useState([])

  // Function to update product stock (positive = increase, negative = decrease)
  const updateProductStock = (productName, quantityChange) => {
    setProducts(prev => prev.map(product => 
      product.name === productName 
        ? { ...product, stock: Math.max(0, product.stock + quantityChange) }
        : product
    ))
  }

  // Function to add new product
  const addProduct = (newProduct) => {
    setProducts(prev => [...prev, { ...newProduct, id: prev.length + 1 }])
  }

  // Get low stock products
  const lowStockProducts = products.filter(p => p.stock <= p.minStock && p.stock > 0)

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
        />
      case 'Inventory':
        return <Inventory 
          closeSidebar={closeSidebar} 
          products={products}
          setProducts={setProducts}
          addProduct={addProduct}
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
        />
      case 'Settings':
        return <Settings closeSidebar={closeSidebar} />
      default:
        return <Dashboard 
          closeSidebar={closeSidebar} 
          products={products}
          sales={sales}
          orders={orders}
          lowStockProducts={lowStockProducts}
        />
    }
  }

  const handlePageChange = (page) => {
    setActivePage(page)
    setIsSidebarOpen(false)
  }

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm z-50">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center shadow-md">
              <span className="text-white font-bold text-lg">J</span>
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              JPL15 Management
            </h1>
          </div>
          <div className="flex items-center space-x-3">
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
