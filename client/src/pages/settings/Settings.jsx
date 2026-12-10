
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Moon, Sun, Bell, Volume2,
  Eye, Camera, CircleUser, LogOut, Shield,
  Monitor
} from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import '../../styles/settings.css'

function Settings() {
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()

  const [settings, setSettings] = useState({
    notifications: true,
    messageSound: true,
    desktopNotifications: false,
    lastSeen: 'Everyone',
    profilePhoto: 'Everyone',
    onlineStatus: 'Everyone'
  })

  const updateSetting = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }))
  }

  const handleLogout = () => {
    navigate('/login')
  }

  return (
    <div className="settings-page">
      <header className="settings-topbar">
        <button onClick={() => navigate('/')} className="settings-back">
          <ArrowLeft size={20} />
        </button>
        <h2>Settings</h2>
      </header>

      <main className="settings-content">

        <section className="settings-section">
          <div className="settings-section-heading">
            <Sun size={19} />
            <h3>Appearance</h3>
          </div>

          <div className="settings-option">
            <div className="settings-option-info">
              {theme === 'light' ? <Sun /> : <Moon />}
              <div>
                <strong>Dark Mode</strong>
                <p>Change your application appearance</p>
              </div>
            </div>
            <button
              className={`settings-switch ${theme === 'dark' ? 'active' : ''}`}
              onClick={toggleTheme}
              type="button"
              aria-label="Toggle dark mode"
            >
              <span />
            </button>
          </div>
        </section>

        <section className="settings-section">
          <div className="settings-section-heading">
            <Bell size={19} />
            <h3>Notifications</h3>
          </div>

          <SettingToggle
            icon={<Bell />}
            title="Notifications"
            description="Receive new message notifications"
            checked={settings.notifications}
            onChange={value => updateSetting('notifications', value)}
          />

          <SettingToggle
            icon={<Volume2 />}
            title="Message Sound"
            description="Play sound for incoming messages"
            checked={settings.messageSound}
            onChange={value => updateSetting('messageSound', value)}
          />

          <SettingToggle
            icon={<Monitor />}
            title="Desktop Notifications"
            description="Show notifications on your desktop"
            checked={settings.desktopNotifications}
            onChange={value => updateSetting('desktopNotifications', value)}
          />
        </section>

        <section className="settings-section">
          <div className="settings-section-heading">
            <Shield size={19} />
            <h3>Privacy</h3>
          </div>

          <SettingSelect
            icon={<Eye />}
            title="Last Seen"
            value={settings.lastSeen}
            onChange={value => updateSetting('lastSeen', value)}
          />

          <SettingSelect
            icon={<Camera />}
            title="Profile Photo"
            value={settings.profilePhoto}
            onChange={value => updateSetting('profilePhoto', value)}
          />

          <SettingSelect
            icon={<CircleUser />}
            title="Online Status"
            value={settings.onlineStatus}
            onChange={value => updateSetting('onlineStatus', value)}
          />
        </section>

        <section className="settings-section">
          <div className="settings-section-heading">
            <CircleUser size={19} />
            <h3>Account</h3>
          </div>

          <button className="settings-logout" onClick={handleLogout}>
            <LogOut size={19} />
            <span>Logout</span>
          </button>
        </section>

      </main>
    </div>
  )
}

function SettingToggle({ icon, title, description, checked, onChange }) {
  return (
    <div className="settings-option">
      <div className="settings-option-info">
        {icon}
        <div>
          <strong>{title}</strong>
          <p>{description}</p>
        </div>
      </div>

      <button
        type="button"
        className={`settings-switch ${checked ? 'active' : ''}`}
        onClick={() => onChange(!checked)}
        aria-label={`Toggle ${title}`}
      >
        <span />
      </button>
    </div>
  )
}

function SettingSelect({ icon, title, value, onChange }) {
  return (
    <div className="settings-option">
      <div className="settings-option-info">
        {icon}
        <div>
          <strong>{title}</strong>
          <p>Choose who can see this information</p>
        </div>
      </div>

      <select value={value} onChange={e => onChange(e.target.value)}>
        <option>Everyone</option>
        <option>Contacts</option>
        <option>Nobody</option>
      </select>
    </div>
  )
}

export default Settings
