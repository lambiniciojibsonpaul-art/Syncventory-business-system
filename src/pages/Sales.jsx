import { useState } from 'react'

const Sales = ({ closeSidebar }) => {
  const [sales, setSales] = useState([])
  const [orders, setOrders] = useState([])
  const [showSaleModal, setShowSaleModal] = useState(false)
  const [showOrderModal, setShowOrderModal] = useState(false)
  const [saleItems, setSaleItems] = useState([{ product: '', quantity: '', price: 0 }])
  const [orderItems, setOrderItems] = useState([{ product: '', quantity: '', price: '', shippingDays: '' }])
  const [description, setDescription] = useState('')
  const [orderDescription, setOrderDescription] = useState('')
  const [filterDate, setFilterDate] = useState('')

  // Sample products (in real app, this would come from Product component or database)
  const availableProducts = [
    { id: 1, name: 'Sample Product 1', price: 299.99 },
    { id: 2, name: 'Sample Product 2', price: 149.99 },
    { id: 3, name: 'Sample Product 3', price: 499.99 },
    { id: 4, name: 'Sample Product 4', price: 79.99 },
    { id: 5, name: 'Sample Product 5', price: 899.99 },
    { id: 6, name: 'Sample Product 6', price: 199.99 },
  ]

  const addSaleItem = () => {
    setSaleItems([...saleItems, { product: '', quantity: '', price: 0 }])
  }

  const removeSaleItem = (index) => {
    setSaleItems(saleItems.filter((_, i) => i !== index))
  }

  const addOrderItem = () => {
    setOrderItems([...orderItems, { product: '', quantity: '', price: '', shippingDays: '' }])
  }

  const removeOrderItem = (index) => {
    setOrderItems(orderItems.filter((_, i) => i !== index))
  }

  const updateOrderItem = (index, field, value) => {
    const newItems = [...orderItems]
    newItems[index][field] = value
    
    if (field === 'product') {
      const product = availableProducts.find(p => p.name === value)
      if (product) {
        newItems[index].price = product.price
      }
    }
    
    setOrderItems(newItems)
  }

  const updateSaleItem = (index, field, value) => {
    const newItems = [...saleItems]
    newItems[index][field] = value
    
    if (field === 'product') {
      const product = availableProducts.find(p => p.name === value)
      if (product) {
        newItems[index].price = product.price
      }
    }
    
    setSaleItems(newItems)
  }

  const calculateTotal = () => {
    return saleItems.reduce((sum, item) => sum + (item.price * (parseInt(item.quantity) || 0)), 0).toFixed(2)
  }

  const calculateOrderTotal = () => {
    return orderItems.reduce((sum, item) => sum + ((parseFloat(item.price) || 0) * (parseInt(item.quantity) || 0)), 0).toFixed(2)
  }

  const handleCreateOrder = () => {
    if (orderItems.some(item => !item.product || !item.quantity || parseInt(item.quantity) <= 0 || !item.price || parseFloat(item.price) <= 0 || !item.shippingDays || parseInt(item.shippingDays) <= 0)) {
      alert('Please fill in all order items correctly')
      return
    }

    const newOrder = {
      id: orders.length + 1,
      date: new Date().toLocaleDateString(),
      time: new Date().toLocaleTimeString(),
      items: orderItems,
      description: orderDescription,
      total: parseFloat(calculateOrderTotal()),
      status: 'Pending'
    }

    setOrders([newOrder, ...orders])
    setShowOrderModal(false)
    setOrderItems([{ product: '', quantity: '', price: '', shippingDays: '' }])
    setOrderDescription('')
  }

  const handleCreateSale = () => {
    if (saleItems.some(item => !item.product || !item.quantity || parseInt(item.quantity) <= 0)) {
      alert('Please fill in all sale items correctly')
      return
    }

    const newSale = {
      id: sales.length + 1,
      date: new Date().toLocaleDateString(),
      time: new Date().toLocaleTimeString(),
      items: saleItems,
      description: description,
      total: parseFloat(calculateTotal())
    }

    setSales([newSale, ...sales])
    setShowSaleModal(false)
    setSaleItems([{ product: '', quantity: '', price: 0 }])
    setDescription('')
  }

  const filteredSales = filterDate 
    ? sales.filter(sale => sale.date === new Date(filterDate).toLocaleDateString())
    : sales

  const totalRevenue = filteredSales.reduce((sum, sale) => sum + sale.total, 0).toFixed(2)
  const totalOrders = filteredSales.length

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Sales</h1>
        <p className="text-gray-600">Monitor and analyze your sales performance.</p>
      </div>

      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-gray-700">Filter by Date:</label>
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {filterDate && (
            <button
              onClick={() => setFilterDate('')}
              className="px-3 py-2 text-sm text-gray-600 hover:text-gray-900 underline"
            >
              Clear
            </button>
          )}
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => { setShowSaleModal(true); closeSidebar?.(); }}
            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg text-sm font-medium hover:shadow-md transition-shadow"
          >
            + Create Sale
          </button>
          <button 
            onClick={() => { setShowOrderModal(true); closeSidebar?.(); }}
            className="px-4 py-2 bg-gradient-to-r from-green-600 to-teal-600 text-white rounded-lg text-sm font-medium hover:shadow-md transition-shadow"
          >
            + Create Order
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center text-xl">💰</div>
            <h3 className="font-semibold text-gray-900">Total Revenue</h3>
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-1">${totalRevenue}</p>
          <p className="text-sm text-gray-500">All time</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-xl">📊</div>
            <h3 className="font-semibold text-gray-900">Total Orders</h3>
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-1">{totalOrders}</p>
          <p className="text-sm text-gray-500">All time</p>
        </div>
      </div>

      {/* Create Sale Modal */}
      {showSaleModal && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Create New Sale</h2>
                <button 
                  onClick={() => setShowSaleModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description (Optional)
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows="2"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Add notes about this sale..."
                  />
                </div>

                <div className="border-t pt-4">
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">Sale Items</h3>
                </div>

                {saleItems.map((item, index) => (
                  <div key={index} className="flex gap-3 items-end p-4 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Product <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={item.product}
                        onChange={(e) => updateSaleItem(index, 'product', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select product</option>
                        {availableProducts.map((product) => (
                          <option key={product.id} value={product.name}>
                            {product.name} - ${product.price}
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="w-24">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Qty <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateSaleItem(index, 'quantity', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="1"
                      />
                    </div>

                    <div className="w-28">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Subtotal
                      </label>
                      <div className="px-4 py-2 bg-gray-100 rounded-lg text-gray-900 font-semibold">
                        ${(item.price * (parseInt(item.quantity) || 0)).toFixed(2)}
                      </div>
                    </div>

                    {saleItems.length > 1 && (
                      <button
                        onClick={() => removeSaleItem(index)}
                        className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}

                <button
                  onClick={addSaleItem}
                  className="w-full px-4 py-2 border-2 border-dashed border-gray-300 text-gray-600 rounded-lg hover:border-blue-500 hover:text-blue-500 transition-colors"
                >
                  + Add Another Product
                </button>

                <div className="pt-4 border-t">
                  <div className="flex justify-between items-center text-xl font-bold">
                    <span>Total:</span>
                    <span className="text-blue-600">${calculateTotal()}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowSaleModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateSale}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-md transition-shadow"
                >
                  Create Sale
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Order Modal */}
      {showOrderModal && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Create New Order</h2>
                <button 
                  onClick={() => setShowOrderModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description (Optional)
                  </label>
                  <textarea
                    value={orderDescription}
                    onChange={(e) => setOrderDescription(e.target.value)}
                    rows="2"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Add notes about this order..."
                  />
                </div>

                <div className="border-t pt-4">
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">Order Items</h3>
                </div>

                {orderItems.map((item, index) => (
                  <div key={index} className="flex gap-3 items-end p-4 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Product <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={item.product}
                        onChange={(e) => updateOrderItem(index, 'product', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select product</option>
                        {availableProducts.map((product) => (
                          <option key={product.id} value={product.name}>
                            {product.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="w-24">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Qty <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateOrderItem(index, 'quantity', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="1"
                      />
                    </div>

                    <div className="w-28">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Price <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.price}
                        onChange={(e) => updateOrderItem(index, 'price', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="0.00"
                      />
                    </div>

                    <div className="w-24">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Days <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={item.shippingDays}
                        onChange={(e) => updateOrderItem(index, 'shippingDays', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="1"
                      />
                    </div>

                    {orderItems.length > 1 && (
                      <button
                        onClick={() => removeOrderItem(index)}
                        className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}

                <button
                  onClick={addOrderItem}
                  className="w-full px-4 py-2 border-2 border-dashed border-gray-300 text-gray-600 rounded-lg hover:border-blue-500 hover:text-blue-500 transition-colors"
                >
                  + Add Another Product
                </button>

                <div className="pt-4 border-t">
                  <div className="flex justify-between items-center text-xl font-bold">
                    <span>Total:</span>
                    <span className="text-green-600">${calculateOrderTotal()}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowOrderModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateOrder}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-green-600 to-teal-600 text-white rounded-lg hover:shadow-md transition-shadow"
                >
                  Create Order
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Recent Sales</h2>
        </div>
        {filteredSales.length === 0 ? (
          <p className="text-gray-500 text-center py-12">{filterDate ? 'No sales found for this date.' : 'No sales records found.'}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredSales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">#{sale.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{sale.date}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{sale.time}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {sale.items.map((item, idx) => (
                        <div key={idx}>{item.product} x{item.quantity}</div>
                      ))}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {sale.description || <span className="text-gray-400 italic">No description</span>}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">${sale.total.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default Sales
