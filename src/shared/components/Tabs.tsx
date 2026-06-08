interface TabItem {
  id: string
  label: string
  count?: number
}

interface TabsProps {
  tabs: TabItem[]
  activeTab: string
  onChange: (id: string) => void
  className?: string
}

export default function Tabs({ tabs, activeTab, onChange, className = '' }: TabsProps) {
  return (
    <div className={`flex items-center border-b border-gray-200 ${className}`}>
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`flex items-center gap-1.5 px-4 py-3 text-sm font-medium transition-colors duration-200 border-b-2 -mb-px focus:outline-none ${
              isActive
                ? 'border-tea-600 text-tea-700'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span className="bg-gray-100 text-gray-600 text-xs px-1.5 py-0.5 rounded-full leading-none">
                {tab.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
