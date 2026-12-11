
import { useState } from 'react'
import { Search, X, ArrowLeft } from 'lucide-react'
import api from '../../services/api'
import Avatar from '../common/Avatar'

function NewChatModal({ onClose, onSelectUser }) {
  const [query, setQuery] = useState('')
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSearch = async (value) => {
    setQuery(value)
    setError('')
    
    if (value.trim().length < 2) {
      setUsers([])
      return
    }

    setLoading(true)

    try {
      const response = await api.get('/auth/search', {
        params: { q: value.trim() }
      })

      setUsers(response.data.users || [])
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to search users.'
      )
      setUsers([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="new-chat-overlay" onClick={onClose}>
      <div
        className="new-chat-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="new-chat-header">
          <button onClick={onClose} aria-label="Back">
            <ArrowLeft size={20} />
          </button>

          <h2>New Chat</h2>

          <button onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </header>

        <div className="new-chat-search">
          <Search size={19} />

          <input
            type="text"
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search by username or phone..."
            autoFocus
          />
        </div>

        <div className="new-chat-results">
          {loading && <p className="new-chat-message">Searching...</p>}

          {!loading && error && (
            <p className="new-chat-error">{error}</p>
          )}

          {!loading && !error && query.trim().length < 2 && (
            <p className="new-chat-message">
              Search using at least 2 characters.
            </p>
          )}

          {!loading && !error && query.trim().length >= 2 && users.length === 0 && (
            <p className="new-chat-message">
              No users found.
            </p>
          )}

          {!loading && users.map((user) => (
            <button
              className="new-chat-user"
              key={user.id}
              onClick={() => onSelectUser(user)}
            >
              <Avatar
                name={user.displayName || user.username || user.phone}
                src={user.avatarUrl}
                size={43}
                online={user.isOnline}
              />

              <span className="new-chat-user-info">
                <strong>
                  {user.displayName || user.username || user.phone}
                </strong>

                <small>
                  {user.username ? `@${user.username}` : user.phone}
                </small>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default NewChatModal
