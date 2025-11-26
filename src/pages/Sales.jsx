import { useState } from 'react'

const Sales = ({ closeSidebar, products, updateProductStock, sales, setSales, orders, setOrders, pendingSales, setPendingSales, pendingOrders, setPendingOrders, formatCurrency }) => {
  const [activeTableTab, setActiveTableTab] = useState('sales')
  const [currentPage, setCurrentPage] = useState(1)
  const [showSaleModal, setShowSaleModal] = useState(false)
  const [showOrderModal, setShowOrderModal] = useState(false)
  const [showConfirmSaleModal, setShowConfirmSaleModal] = useState(false)
  const [showConfirmOrderModal, setShowConfirmOrderModal] = useState(false)
  const [showDeleteSaleModal, setShowDeleteSaleModal] = useState(false)
  const [showDeleteOrderModal, setShowDeleteOrderModal] = useState(false)
  const [itemToDelete, setItemToDelete] = useState(null)
  const [confirmPassword, setConfirmPassword] = useState('')
  const [deliveryReference, setDeliveryReference] = useState('')
  const [selectedPendingItems, setSelectedPendingItems] = useState([])
  const [saleItems, setSaleItems] = useState([{ product: '', quantity: '', price: 0 }])
  const [orderItems, setOrderItems] = useState([{ product: '', quantity: '', price: '' }])
  const [description, setDescription] = useState('')
  const [orderDescription, setOrderDescription] = useState('')
  const [filterDate, setFilterDate] = useState('')
  const [saleSearchTerms, setSaleSearchTerms] = useState({})
  const [orderSearchTerms, setOrderSearchTerms] = useState({})
  const [showSaleDropdown, setShowSaleDropdown] = useState({})
  const [showOrderDropdown, setShowOrderDropdown] = useState({})

  // Use products from props
  const availableProducts = products

  const addSaleItem = () => {
    setSaleItems([...saleItems, { product: '', quantity: '', price: 0 }])
  }

  const removeSaleItem = (index) => {
    setSaleItems(saleItems.filter((_, i) => i !== index))
  }

  const addOrderItem = () => {
    setOrderItems([...orderItems, { product: '', quantity: '', price: '' }])
  }

  const removeOrderItem = (index) => {
    setOrderItems(orderItems.filter((_, i) => i !== index))
  }

  const updateOrderItem = (index, field, value) => {
    const newItems = [...orderItems]
    newItems[index][field] = value
    
    if (field === 'product') {
      const product = products.find(p => p.name === value)
      if (product) {
        newItems[index].price = product.costPrice
      }
    }
    
    setOrderItems(newItems)
  }

  const updateSaleItem = (index, field, value) => {
    const newItems = [...saleItems]
    newItems[index][field] = value
    
    if (field === 'product') {
      const product = products.find(p => p.name === value)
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
    if (!orderDescription.trim()) {
      alert('Please enter a description')
      return
    }
    
    if (orderItems.some(item => !item.product || !item.quantity || parseInt(item.quantity) <= 0 || !item.price || parseFloat(item.price) <= 0)) {
      alert('Please fill in all order items correctly')
      return
    }

    const currentDate = new Date().toLocaleDateString()
    const currentTime = new Date().toLocaleTimeString()

    // Create separate order for each item
    const newOrders = orderItems.map((item, index) => ({
      id: pendingOrders.length + orders.length + index + 1,
      date: currentDate,
      time: currentTime,
      items: [item], // Single item per order
      description: orderDescription,
      total: parseFloat(item.price) * parseInt(item.quantity),
      status: 'Pending Delivery'
    }))

    setPendingOrders([...newOrders, ...pendingOrders])
    setShowOrderModal(false)
    setOrderItems([{ product: '', quantity: '', price: '' }])
    setOrderDescription('')
    alert(`${newOrders.length} order(s) created! Please confirm delivery to add to orders table.`)
  }

  const handleCreateSale = () => {
    if (!description.trim()) {
      alert('Please enter a description')
      return
    }
    
    if (saleItems.some(item => !item.product || !item.quantity || parseInt(item.quantity) <= 0)) {
      alert('Please fill in all sale items correctly')
      return
    }

    // Check if there's enough stock for each item
    for (const item of saleItems) {
      const product = products.find(p => p.name === item.product)
      if (product) {
        const requestedQty = parseInt(item.quantity)
        if (product.stock < requestedQty) {
          alert(`Insufficient stock for ${item.product}. Available: ${product.stock}, Requested: ${requestedQty}`)
          return
        }
      }
    }

    const currentDate = new Date().toLocaleDateString()
    const currentTime = new Date().toLocaleTimeString()

    // Create separate sale for each item
    const newSales = saleItems.map((item, index) => ({
      id: pendingSales.length + sales.length + index + 1,
      date: currentDate,
      time: currentTime,
      items: [item], // Single item per sale
      description: description,
      total: parseFloat(item.price) * parseInt(item.quantity),
      status: 'Pending Confirmation'
    }))

    setPendingSales([...newSales, ...pendingSales])
    setShowSaleModal(false)
    setSaleItems([{ product: '', quantity: '', price: 0 }])
    setDescription('')
    alert(`${newSales.length} sale(s) created! Please confirm to add to sales table.`)
  }

  const handleConfirmSales = () => {
    if (!confirmPassword) {
      alert('Please enter password for confirmation')
      return
    }
    
    if (confirmPassword !== 'admin123') {
      alert('Incorrect password')
      return
    }

    if (selectedPendingItems.length === 0) {
      alert('Please select sales to confirm')
      return
    }

    const confirmedSales = pendingSales.filter(sale => selectedPendingItems.includes(sale.id))
    const remainingPending = pendingSales.filter(sale => !selectedPendingItems.includes(sale.id))
    
    // Update inventory: decrease stock for each sold item
    confirmedSales.forEach(sale => {
      sale.items.forEach(item => {
        updateProductStock(item.product, -parseInt(item.quantity))
      })
    })
    
    setSales([...confirmedSales, ...sales])
    setPendingSales(remainingPending)
    setSelectedPendingItems([])
    setConfirmPassword('')
    setShowConfirmSaleModal(false)
    alert(`${confirmedSales.length} sale(s) confirmed successfully! Inventory updated.`)
  }

  const handleConfirmOrders = () => {
    if (!deliveryReference) {
      alert('Please enter delivery reference number')
      return
    }

    if (selectedPendingItems.length === 0) {
      alert('Please select orders to confirm')
      return
    }

    const confirmedOrders = pendingOrders.filter(order => selectedPendingItems.includes(order.id)).map(order => ({
      ...order,
      reference: deliveryReference
    }))
    const remainingPending = pendingOrders.filter(order => !selectedPendingItems.includes(order.id))
    
    // Update inventory: increase stock for each delivered order item
    confirmedOrders.forEach(order => {
      order.items.forEach(item => {
        updateProductStock(item.product, parseInt(item.quantity))
      })
    })
    
    setOrders([...confirmedOrders, ...orders])
    setPendingOrders(remainingPending)
    setSelectedPendingItems([])
    setDeliveryReference('')
    setShowConfirmOrderModal(false)
    alert(`${confirmedOrders.length} order(s) confirmed as delivered! Inventory updated.`)
  }

  const toggleSelectPendingItem = (id) => {
    setSelectedPendingItems(prev => 
      prev.includes(id) ? prev.filter(itemId => itemId !== id) : [...prev, id]
    )
  }

  const handleDeleteSaleClick = (sale) => {
    setItemToDelete(sale)
    setShowDeleteSaleModal(true)
  }

  const confirmDeleteSale = () => {
    if (itemToDelete) {
      setPendingSales(pendingSales.filter(s => s.id !== itemToDelete.id))
      setSelectedPendingItems(selectedPendingItems.filter(id => id !== itemToDelete.id))
    }
    setShowDeleteSaleModal(false)
    setItemToDelete(null)
  }

  const handleDeleteOrderClick = (order) => {
    setItemToDelete(order)
    setShowDeleteOrderModal(true)
  }

  const confirmDeleteOrder = () => {
    if (itemToDelete) {
      setPendingOrders(pendingOrders.filter(o => o.id !== itemToDelete.id))
      setSelectedPendingItems(selectedPendingItems.filter(id => id !== itemToDelete.id))
    }
    setShowDeleteOrderModal(false)
    setItemToDelete(null)
  }

  const filteredSales = (filterDate 
    ? sales.filter(sale => sale.date === new Date(filterDate).toLocaleDateString())
    : sales).sort((a, b) => b.id - a.id)

  const filteredOrders = (filterDate
    ? orders.filter(order => order.date === new Date(filterDate).toLocaleDateString())
    : orders).sort((a, b) => b.id - a.id)

  // Get items per page from preferences
  const itemsPerPage = (() => {
    const saved = localStorage.getItem('preferences')
    return saved ? JSON.parse(saved).itemsPerPage : 10
  })()

  // Pagination logic for sales
  const totalSalesPages = Math.ceil(filteredSales.length / itemsPerPage)
  const salesStartIndex = (currentPage - 1) * itemsPerPage
  const salesEndIndex = salesStartIndex + itemsPerPage
  const paginatedSales = filteredSales.slice(salesStartIndex, salesEndIndex)

  // Pagination logic for orders
  const totalOrdersPages = Math.ceil(filteredOrders.length / itemsPerPage)
  const ordersStartIndex = (currentPage - 1) * itemsPerPage
  const ordersEndIndex = ordersStartIndex + itemsPerPage
  const paginatedOrders = filteredOrders.slice(ordersStartIndex, ordersEndIndex)

  const handlePreviousPage = () => {
    setCurrentPage(prev => Math.max(1, prev - 1))
  }

  const handleNextPage = () => {
    const maxPages = activeTableTab === 'sales' ? totalSalesPages : totalOrdersPages
    setCurrentPage(prev => Math.min(maxPages, prev + 1))
  }

  // Reset to page 1 when switching tabs or changing filters
  const handleTabChange = (tab) => {
    setActiveTableTab(tab)
    setCurrentPage(1)
  }

  const handleDateFilterChange = (e) => {
    setFilterDate(e.target.value)
    setCurrentPage(1)
  }

  // Calculate financial metrics
  const totalRevenue = filteredSales.reduce((sum, sale) => sum + sale.total, 0)
  const totalExpenses = filteredOrders.reduce((sum, order) => sum + order.total, 0)
  const netProfit = totalRevenue - totalExpenses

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
            onChange={handleDateFilterChange}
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center text-xl">💰</div>
              <h3 className="font-semibold text-gray-900">Total Revenue</h3>
            </div>
            {pendingSales.length > 0 && (
              <button
                onClick={() => {
                  setShowConfirmSaleModal(true)
                  closeSidebar?.()
                }}
                className="px-3 py-1.5 bg-green-600 text-white text-xs rounded-lg hover:bg-green-700 transition-colors"
              >
                Confirm Sales ({pendingSales.length})
              </button>
            )}
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-1">{formatCurrency(totalRevenue)}</p>
          <p className="text-sm text-gray-500">From {filteredSales.length} sales</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center text-xl">📦</div>
              <h3 className="font-semibold text-gray-900">Total Expenses</h3>
            </div>
            {pendingOrders.length > 0 && (
              <button
                onClick={() => {
                  setShowConfirmOrderModal(true)
                  closeSidebar?.()
                }}
                className="px-3 py-1.5 bg-blue-600 text-white text-xs rounded-lg hover:bg-blue-700 transition-colors"
              >
                Confirm Orders ({pendingOrders.length})
              </button>
            )}
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-1">{formatCurrency(totalExpenses)}</p>
          <p className="text-sm text-gray-500">From {filteredOrders.length} orders</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${netProfit >= 0 ? 'from-blue-500 to-blue-600' : 'from-orange-500 to-orange-600'} flex items-center justify-center text-xl`}>
              {netProfit >= 0 ? '📈' : '📉'}
            </div>
            <h3 className="font-semibold text-gray-900">Net Profit</h3>
          </div>
          <p className={`text-3xl font-bold mb-1 ${netProfit >= 0 ? 'text-blue-600' : 'text-orange-600'}`}>
            {formatCurrency(netProfit)}
          </p>
          <p className="text-sm text-gray-500">Revenue - Expenses</p>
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
                    Description <span className="text-red-500">*</span>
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
                    <div className="flex-1 relative">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Product <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={saleSearchTerms[index] !== undefined ? saleSearchTerms[index] : item.product}
                        onChange={(e) => {
                          setSaleSearchTerms({...saleSearchTerms, [index]: e.target.value})
                          setShowSaleDropdown({...showSaleDropdown, [index]: true})
                        }}
                        onFocus={() => setShowSaleDropdown({...showSaleDropdown, [index]: true})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Search product..."
                      />
                      {showSaleDropdown[index] && (
                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                          {availableProducts
                            .filter(product => 
                              product.name.toLowerCase().includes((saleSearchTerms[index] || '').toLowerCase())
                            )
                            .map((product) => (
                              <div
                                key={product.id}
                                onClick={() => {
                                  updateSaleItem(index, 'product', product.name)
                                  setSaleSearchTerms({...saleSearchTerms, [index]: product.name})
                                  setShowSaleDropdown({...showSaleDropdown, [index]: false})
                                }}
                                className="px-4 py-2 hover:bg-blue-50 cursor-pointer"
                              >
                                {product.name}
                              </div>
                            ))}
                        </div>
                      )}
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
                        {(item.price * (parseInt(item.quantity) || 0)).toFixed(2)}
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
                    <span className="text-blue-600">{formatCurrency(calculateTotal())}</span>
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
                    Description <span className="text-red-500">*</span>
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
                    <div className="flex-1 relative">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Product <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={orderSearchTerms[index] !== undefined ? orderSearchTerms[index] : item.product}
                        onChange={(e) => {
                          setOrderSearchTerms({...orderSearchTerms, [index]: e.target.value})
                          setShowOrderDropdown({...showOrderDropdown, [index]: true})
                        }}
                        onFocus={() => setShowOrderDropdown({...showOrderDropdown, [index]: true})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Search product..."
                      />
                      {showOrderDropdown[index] && (
                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                          {availableProducts
                            .filter(product => 
                              product.name.toLowerCase().includes((orderSearchTerms[index] || '').toLowerCase())
                            )
                            .map((product) => (
                              <div
                                key={product.id}
                                onClick={() => {
                                  updateOrderItem(index, 'product', product.name)
                                  setOrderSearchTerms({...orderSearchTerms, [index]: product.name})
                                  setShowOrderDropdown({...showOrderDropdown, [index]: false})
                                }}
                                className="px-4 py-2 hover:bg-blue-50 cursor-pointer"
                              >
                                {product.name}
                              </div>
                            ))}
                        </div>
                      )}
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
                        Subtotal
                      </label>
                      <div className="px-4 py-2 bg-gray-100 rounded-lg text-gray-900 font-semibold">
                        {(item.price * (parseInt(item.quantity) || 0)).toFixed(2)}
                      </div>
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
                    <span className="text-green-600">{formatCurrency(calculateOrderTotal())}</span>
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
        <div className="border-b border-gray-200">
          <div className="flex">
            <button
              onClick={() => handleTabChange('sales')}
              className={`px-6 py-4 text-sm font-medium transition-colors ${
                activeTableTab === 'sales'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              💰 Sales
            </button>
            <button
              onClick={() => handleTabChange('orders')}
              className={`px-6 py-4 text-sm font-medium transition-colors ${
                activeTableTab === 'orders'
                  ? 'border-b-2 border-green-600 text-green-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              📦 Orders
            </button>
          </div>
        </div>

        {activeTableTab === 'sales' && (
          <>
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
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item Price</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {paginatedSales.map((sale) => (
                      <tr key={sale.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">#{sale.id}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{sale.date}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{sale.time}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {sale.items.map((item, idx) => (
                            <div key={idx}>{item.product}</div>
                          ))}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {sale.items.map((item, idx) => (
                            <div key={idx}>{item.quantity}</div>
                          ))}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {sale.items.map((item, idx) => (
                            <div key={idx}>{formatCurrency(item.price)}</div>
                          ))}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {sale.description || <span className="text-gray-400 italic">No description</span>}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">{formatCurrency(sale.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {filteredSales.length > 0 && (
              <div className="p-4 border-t border-gray-200 flex justify-between items-center">
                <div className="text-sm text-gray-600">
                  Showing {salesStartIndex + 1} to {Math.min(salesEndIndex, filteredSales.length)} of {filteredSales.length} sales
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handlePreviousPage}
                    disabled={currentPage === 1}
                    className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Previous
                  </button>
                  <span className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg">
                    Page {currentPage} of {totalSalesPages}
                  </span>
                  <button
                    onClick={handleNextPage}
                    disabled={currentPage === totalSalesPages}
                    className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {activeTableTab === 'orders' && (
          <>
            {filteredOrders.length === 0 ? (
              <p className="text-gray-500 text-center py-12">No orders found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item Price</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reference</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {paginatedOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">#{order.id}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{order.date}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{order.time}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {order.items.map((item, idx) => (
                            <div key={idx}>{item.product}</div>
                          ))}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {order.items.map((item, idx) => (
                            <div key={idx}>{item.quantity}</div>
                          ))}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {order.items.map((item, idx) => (
                            <div key={idx}>{formatCurrency(item.price)}</div>
                          ))}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {order.description || <span className="text-gray-400 italic">No description</span>}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">{formatCurrency(order.total)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {order.reference || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {filteredOrders.length > 0 && (
              <div className="p-4 border-t border-gray-200 flex justify-between items-center">
                <div className="text-sm text-gray-600">
                  Showing {ordersStartIndex + 1} to {Math.min(ordersEndIndex, filteredOrders.length)} of {filteredOrders.length} orders
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handlePreviousPage}
                    disabled={currentPage === 1}
                    className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Previous
                  </button>
                  <span className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg">
                    Page {currentPage} of {totalOrdersPages}
                  </span>
                  <button
                    onClick={handleNextPage}
                    disabled={currentPage === totalOrdersPages}
                    className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Confirm Sales Modal */}
      {showConfirmSaleModal && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Confirm Sales</h2>
                <button 
                  onClick={() => {
                    setShowConfirmSaleModal(false)
                    setSelectedPendingItems([])
                    setConfirmPassword('')
                  }}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>

              <div className="mb-6">
                <p className="text-gray-600 mb-4">Select sales to confirm and enter password:</p>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Confirmation Password *
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter password"
                  />
                  <p className="mt-2 text-xs text-gray-500">Default password: admin123</p>
                </div>

                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          <input
                            type="checkbox"
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedPendingItems(pendingSales.map(s => s.id))
                              } else {
                                setSelectedPendingItems([])
                              }
                            }}
                            checked={selectedPendingItems.length === pendingSales.length && pendingSales.length > 0}
                            className="rounded"
                          />
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {pendingSales.map((sale) => (
                        <tr key={sale.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              checked={selectedPendingItems.includes(sale.id)}
                              onChange={() => toggleSelectPendingItem(sale.id)}
                              className="rounded"
                            />
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">#{sale.id}</td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{sale.date}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {sale.items.map((item, idx) => (
                              <div key={idx}>{item.product} x{item.quantity}</div>
                            ))}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm font-bold text-gray-900">{formatCurrency(sale.total)}</td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <button
                              onClick={() => handleDeleteSaleClick(sale)}
                              className="text-red-600 hover:text-red-800 font-bold text-lg"
                            >
                              ✕
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowConfirmSaleModal(false)
                    setSelectedPendingItems([])
                    setConfirmPassword('')
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmSales}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-green-600 to-teal-600 text-white rounded-lg hover:shadow-md transition-shadow"
                >
                  Confirm Selected Sales
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Orders Modal */}
      {showConfirmOrderModal && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Confirm Orders Delivery</h2>
                <button 
                  onClick={() => {
                    setShowConfirmOrderModal(false)
                    setSelectedPendingItems([])
                    setDeliveryReference('')
                  }}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>

              <div className="mb-6">
                <p className="text-gray-600 mb-4">Select orders to confirm delivery and enter reference number:</p>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Delivery Reference Number *
                  </label>
                  <input
                    type="text"
                    value={deliveryReference}
                    onChange={(e) => setDeliveryReference(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter delivery reference number"
                  />
                </div>

                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          <input
                            type="checkbox"
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedPendingItems(pendingOrders.map(o => o.id))
                              } else {
                                setSelectedPendingItems([])
                              }
                            }}
                            checked={selectedPendingItems.length === pendingOrders.length && pendingOrders.length > 0}
                            className="rounded"
                          />
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {pendingOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              checked={selectedPendingItems.includes(order.id)}
                              onChange={() => toggleSelectPendingItem(order.id)}
                              className="rounded"
                            />
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">#{order.id}</td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{order.date}</td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            {order.description === 'Auto-Reorder' ? (
                              <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                                Auto-Reorder
                              </span>
                            ) : (
                              <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800">
                                Manual
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {order.items.map((item, idx) => (
                              <div key={idx}>{item.product} x{item.quantity}</div>
                            ))}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm font-bold text-gray-900">{formatCurrency(order.total)}</td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <button
                              onClick={() => handleDeleteOrderClick(order)}
                              className="text-red-600 hover:text-red-800 font-bold text-lg"
                            >
                              ✕
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowConfirmOrderModal(false)
                    setSelectedPendingItems([])
                    setDeliveryReference('')
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmOrders}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-md transition-shadow"
                >
                  Confirm Selected Orders
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Sale Confirmation Modal */}
      {showDeleteSaleModal && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <div className="flex items-start gap-4 mb-6">
              <div className="text-4xl">⚠️</div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  Delete Sale
                </h3>
                <p className="text-gray-700 text-sm">
                  Are you sure you want to delete this sale? This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowDeleteSaleModal(false)
                  setItemToDelete(null)
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteSale}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Order Confirmation Modal */}
      {showDeleteOrderModal && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <div className="flex items-start gap-4 mb-6">
              <div className="text-4xl">⚠️</div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  Delete Order
                </h3>
                <p className="text-gray-700 text-sm">
                  Are you sure you want to delete this order? This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowDeleteOrderModal(false)
                  setItemToDelete(null)
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteOrder}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Sales
