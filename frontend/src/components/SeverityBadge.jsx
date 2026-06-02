const SEVERITY_STYLES = {
  Emergency: 'bg-red-100 text-red-800 border-red-300',
  Urgent:    'bg-orange-100 text-orange-800 border-orange-300',
  Severe:    'bg-yellow-100 text-yellow-800 border-yellow-300',
  Medium:    'bg-blue-100 text-blue-800 border-blue-300',
  Low:       'bg-green-100 text-green-800 border-green-300',
}

const SEVERITY_ICONS = {
  Emergency: '🚨',
  Urgent:    '⚠️',
  Severe:    '🔶',
  Medium:    '🔵',
  Low:       '✅',
}

const ATTENTION_WINDOWS = {
  Emergency: '< 1 hour',
  Urgent:    '1–3 hours',
  Severe:    '5–12 hours',
  Medium:    '1–2 days',
  Low:       '1–2 weeks',
}

export default function SeverityBadge({ severity, showWindow = false, size = 'md' }) {
  const style  = SEVERITY_STYLES[severity] || 'bg-gray-100 text-gray-800 border-gray-300'
  const icon   = SEVERITY_ICONS[severity]  || '❓'
  const window = ATTENTION_WINDOWS[severity] || ''

  const sizeClass = size === 'lg'
    ? 'text-base px-4 py-2 font-bold'
    : 'text-xs px-2.5 py-1 font-semibold'

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border ${style} ${sizeClass}`}>
      <span>{icon}</span>
      <span>{severity}</span>
      {showWindow && <span className="opacity-70">· {window}</span>}
    </span>
  )
}

export { ATTENTION_WINDOWS, SEVERITY_ICONS, SEVERITY_STYLES }
