const Dashboard = () => {
  const stats = [
    { label: 'Total Products', value: '0', icon: '📦', color: 'blue', trend: '+0%' },
    { label: 'Inventory Items', value: '0', icon: '📋', color: 'purple', trend: '+0%' },
    { label: 'Total Sales', value: '$0', icon: '💰', color: 'green', trend: '+0%' },
    { label: 'Revenue', value: '$0', icon: '📈', color: 'orange', trend: '+0%' }
  ]

  const colorClasses = {
    blue: 'from-blue-500 to-blue-600',
    purple: 'from-purple-500 to-purple-600',
    green: 'from-green-500 to-green-600',
    orange: 'from-orange-500 to-orange-600'
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Welcome back! Here's an overview of your business.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${colorClasses[stat.color]} flex items-center justify-center text-2xl shadow-sm`}>
                {stat.icon}
              </div>
              <span className="text-sm font-medium text-green-600">{stat.trend}</span>
            </div>
            <h3 className="text-gray-600 text-sm font-medium mb-1">{stat.label}</h3>
            <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Activity</h2>
        <p className="text-gray-500 text-center py-8">No recent activity to display</p>
      </div>
    </div>
  )
}

export default Dashboard
