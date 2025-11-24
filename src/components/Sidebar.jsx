const Sidebar = ({ activePage, setActivePage, isOpen, onClose }) => {
  const menuItems = [
    { name: 'Dashboard', icon: '📊' },
    { name: 'Product', icon: '📦' },
    { name: 'Inventory', icon: '📋' },
    { name: 'Sales', icon: '💰' },
    { name: 'Settings', icon: '⚙️' }
  ]

  return (
    <>
      {isOpen && <div className="md:hidden fixed inset-0 bg-black/30 backdrop-blur z-[999]" onClick={onClose}></div>}
      <nav className={`w-64 bg-white border-r border-gray-200 flex flex-col shadow-sm transition-transform duration-300 md:relative md:translate-x-0 fixed left-0 top-0 h-full z-[1000] ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="px-4 py-6">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-3">Navigation</p>
      </div>
      <ul className="list-none flex-1 px-3 space-y-1">
        {menuItems.map((item) => (
          <li
            key={item.name}
            className={`flex items-center space-x-3 px-4 py-3 rounded-lg cursor-pointer transition-all text-sm font-medium ${
              activePage === item.name 
                ? 'bg-gradient-to-r from-blue-50 to-purple-50 text-blue-700 shadow-sm' 
                : 'text-gray-700 hover:bg-gray-50'
            }`}
            onClick={() => setActivePage(item.name)}
          >
            <span className="text-xl">{item.icon}</span>
            <span>{item.name}</span>
          </li>
        ))}
      </ul>
      </nav>
    </>
  )
}

export default Sidebar
