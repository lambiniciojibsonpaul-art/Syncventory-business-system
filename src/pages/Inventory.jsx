import { useState } from 'react'

const Inventory = () => {
  const [searchQuery, setSearchQuery] = useState('')

  const inventory = [
    { id: 1, name: 'Sample Product 1', sku: 'SKU-001', category: 'Electronics', stock: 45, minStock: 10 },
    { id: 2, name: 'Sample Product 2', sku: 'SKU-002', category: 'Accessories', stock: 120, minStock: 20 },
    { id: 3, name: 'Sample Product 3', sku: 'SKU-003', category: 'Electronics', stock: 30, minStock: 15 },
    { id: 4, name: 'Sample Product 4', sku: 'SKU-004', category: 'Home & Garden', stock: 200, minStock: 50 },
    { id: 5, name: 'Sample Product 5', sku: 'SKU-005', category: 'Electronics', stock: 15, minStock: 10 },
    { id: 6, name: 'Sample Product 6', sku: 'SKU-006', category: 'Accessories', stock: 80, minStock: 25 },
  ]

  const filteredInventory = inventory.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.category.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const totalItems = inventory.reduce((sum, item) => sum + item.stock, 0)
  const lowStock = inventory.filter(item => item.stock <= item.minStock).length
  const outOfStock = inventory.filter(item => item.stock === 0).length

  const getStockStatus = (stock, minStock) => {
    if (stock === 0) return { label: 'Out of Stock', color: 'text-red-600 bg-red-50' }
    if (stock <= minStock) return { label: 'Low Stock', color: 'text-orange-600 bg-orange-50' }
    return { label: 'In Stock', color: 'text-green-600 bg-green-50' }
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Inventory</h1>
        <p className="text-gray-600">Track and manage your stock levels.</p>
      </div>

      <div className="mb-6">
        <input
          type="text"
          placeholder="Search by product name, SKU, or category..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-2">
            <span className="text-2xl">📦</span>
            <h3 className="font-semibold text-gray-900">Total Items</h3>
          </div>
          <p className="text-3xl font-bold text-gray-900">{totalItems}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-2">
            <span className="text-2xl">⚠️</span>
            <h3 className="font-semibold text-gray-900">Low Stock</h3>
          </div>
          <p className="text-3xl font-bold text-orange-600">{lowStock}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-2">
            <span className="text-2xl">❌</span>
            <h3 className="font-semibold text-gray-900">Out of Stock</h3>
          </div>
          <p className="text-3xl font-bold text-red-600">{outOfStock}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Inventory Management</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SKU</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredInventory.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                    No inventory items found{searchQuery && ` matching "${searchQuery}"`}
                  </td>
                </tr>
              ) : (
                filteredInventory.map((item) => {
                const status = getStockStatus(item.stock, item.minStock)
                return (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{item.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-600">{item.sku}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-600">{item.category}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-gray-900">{item.stock}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${status.color}`}>
                        {status.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex items-center gap-2">
                        <button className="px-3 py-1.5 bg-green-600 text-white rounded hover:bg-green-700 transition-colors font-medium">
                          + Add
                        </button>
                        <button className="px-3 py-1.5 bg-red-600 text-white rounded hover:bg-red-700 transition-colors font-medium">
                          - Remove
                        </button>
                        <button className="px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors font-medium">
                          ✏️ Edit
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Inventory
