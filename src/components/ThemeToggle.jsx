import { Sun, Moon } from 'lucide-react'


export default function ThemeToggle({ theme, toggle }) {

  return (
    <button
      onClick={toggle}
      title={theme === 'dark' ? 'Aydınlık tema' : 'Karanlık tema'}
      className="p-2 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
    >
      {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  )
}
