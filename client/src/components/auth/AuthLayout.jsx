
import { MessageCircle, Moon, Sun } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'

function AuthLayout({ children, title, subtitle }) {
  const { theme, toggleTheme } = useTheme()

  return (
    <div className="auth-page">

      <button
        className="auth-theme-toggle"
        onClick={toggleTheme}
        title="Change theme"
      >
        {theme === 'light' ? <Moon size={19} /> : <Sun size={19} />}
      </button>

      <div className="auth-brand">
        <div className="brand-icon">
          <MessageCircle size={27} />
        </div>

        <span>Let's Chat</span>
      </div>

      <div className="auth-card">

        <div className="auth-heading">
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>

        {children}

      </div>

      <footer className="auth-footer">
        © {new Date().getFullYear()} Let's Chat. All rights reserved.
      </footer>

    </div>
  )
}

export default AuthLayout
