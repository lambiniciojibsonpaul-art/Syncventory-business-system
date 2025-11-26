import { useState, useMemo } from 'react'

const Dashboard = ({ products, sales, orders, lowStockProducts, formatCurrency }) => {
  const [timeRange, setTimeRange] = useState('weekly') // weekly, monthly, yearly

  // Filter sales and orders by time range
  const getFilteredData = () => {
    const now = new Date()
    const getStartDate = () => {
      if (timeRange === 'weekly') {
        const date = new Date(now)
        date.setDate(date.getDate() - 7)
        return date
      } else if (timeRange === 'monthly') {
        const date = new Date(now)
        date.setMonth(date.getMonth() - 1)
        return date
      } else if (timeRange === 'yearly') {
        const date = new Date(now)
        date.setFullYear(date.getFullYear() - 1)
        return date
      }
    }

    const startDate = getStartDate()

    const filteredSales = sales.filter(sale => {
      const saleDate = new Date(sale.date)
      return saleDate >= startDate
    })

    const filteredOrders = orders.filter(order => {
      const orderDate = new Date(order.date)
      return orderDate >= startDate
    })

    return { filteredSales, filteredOrders }
  }

  const { filteredSales, filteredOrders } = useMemo(getFilteredData, [sales, orders, timeRange])

  // Calculate metrics
  const totalRevenue = filteredSales.reduce((sum, sale) => sum + sale.total, 0)
  const totalExpenses = filteredOrders.reduce((sum, order) => sum + order.total, 0)
  const netProfit = totalRevenue - totalExpenses
  const totalInventoryValue = products.reduce((sum, p) => sum + (p.stock * p.price), 0)

  const stats = [
    { label: 'Total Products', value: products.length.toString(), icon: '📦', color: 'blue' },
    { label: 'Total Revenue', value: formatCurrency(totalRevenue), icon: '💰', color: 'green' },
    { label: 'Total Expenses', value: formatCurrency(totalExpenses), icon: '📦', color: 'red' },
    { label: 'Net Profit', value: formatCurrency(netProfit), icon: '📈', color: netProfit >= 0 ? 'orange' : 'red' }
  ]

  const colorClasses = {
    blue: 'from-blue-500 to-blue-600',
    purple: 'from-purple-500 to-purple-600',
    green: 'from-green-500 to-green-600',
    orange: 'from-orange-500 to-orange-600',
    red: 'from-red-500 to-red-600'
  }

  // Get recent activity (last 5 sales and orders combined)
  const recentActivity = [
    ...sales.map(s => ({ ...s, type: 'Sales' })),
    ...orders.map(o => ({ ...o, type: 'Order' }))
  ]
    .sort((a, b) => {
      const dateA = new Date(`${a.date} ${a.time}`)
      const dateB = new Date(`${b.date} ${b.time}`)
      return dateB - dateA
    })
    .slice(0, 5)

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
          <p className="text-gray-600">Welcome back! Here's an overview of your business.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setTimeRange('weekly')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              timeRange === 'weekly'
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            Weekly
          </button>
          <button
            onClick={() => setTimeRange('monthly')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              timeRange === 'monthly'
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setTimeRange('yearly')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              timeRange === 'yearly'
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            Yearly
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${colorClasses[stat.color]} flex items-center justify-center text-2xl shadow-sm`}>
                {stat.icon}
              </div>
            </div>
            <h3 className="text-gray-600 text-sm font-medium mb-1">{stat.label}</h3>
            <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>

      {lowStockProducts.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 mb-8">
          <h2 className="text-xl font-semibold text-yellow-900 mb-4">⚠️ Low Stock Alert</h2>
          <div className="space-y-2">
            {lowStockProducts.map(product => (
              <div key={product.id} className="flex justify-between items-center bg-white rounded-lg p-3">
                <span className="font-medium text-gray-900">{product.name}</span>
                <span className="text-sm text-yellow-700">Stock: {product.stock}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Inventory Overview</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Items</span>
              <span className="font-bold text-gray-900">{products.reduce((sum, p) => sum + p.stock, 0)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Value</span>
              <span className="font-bold text-gray-900">{formatCurrency(totalInventoryValue)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Low Stock Items</span>
              <span className="font-bold text-yellow-600">{lowStockProducts.length}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Sales Overview ({timeRange})</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Sales</span>
              <span className="font-bold text-gray-900">{filteredSales.length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Orders</span>
              <span className="font-bold text-gray-900">{filteredOrders.length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Profit Margin</span>
              <span className={`font-bold ${netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {totalRevenue > 0 ? ((netProfit / totalRevenue) * 100).toFixed(1) : '0'}%
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Activity</h2>
        {recentActivity.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No recent activity to display</p>
        ) : (
          <div className="space-y-3">
            {recentActivity.map((activity, index) => (
              <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div>
                  <span className={`inline-block px-2 py-1 text-xs rounded-full mr-2 ${
                    activity.type === 'Order' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {activity.type}
                  </span>
                  <span className="font-medium text-gray-900">
                    {activity.items?.map(i => i.product).join(', ') || 'N/A'}
                  </span>
                </div>
                <div className="text-right">
                  <div className="font-bold text-gray-900">{formatCurrency(activity.total)}</div>
                  <div className="text-xs text-gray-500">{activity.date} {activity.time}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard