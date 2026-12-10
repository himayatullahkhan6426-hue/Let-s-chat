
import { useState } from 'react'
import { Camera, ArrowLeft, Save, User, Mail, Phone, AtSign, Info } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import '../../styles/profile.css'

function Profile() {
  const navigate = useNavigate()

  const [profile, setProfile] = useState({
    name: 'Himayat Khan',
    username: 'himayat',
    email: 'himayat@example.com',
    phone: '',
    about: 'Hey there! I am using Let’s Chat.'
  })

  const [saved, setSaved] = useState(false)

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value })
    setSaved(false)
  }

  const handleSave = (e) => {
    e.preventDefault()
    setSaved(true)
  }

  return (
    <div className="profile-page">
      <header className="profile-topbar">
        <button onClick={() => navigate('/')} className="profile-back">
          <ArrowLeft size={20} />
        </button>
        <h2>My Profile</h2>
      </header>

      <div className="profile-content">
        <div className="profile-avatar-section">
          <div className="profile-avatar">
            {profile.name.charAt(0).toUpperCase()}
            <button className="profile-camera" type="button">
              <Camera size={17} />
            </button>
          </div>
          <h2>{profile.name}</h2>
          <p>@{profile.username}</p>
        </div>

        <form className="profile-form" onSubmit={handleSave}>
          <div className="profile-field">
            <label><User size={17} /> Full Name</label>
            <input name="name" value={profile.name} onChange={handleChange} required />
          </div>

          <div className="profile-field">
            <label><AtSign size={17} /> Username</label>
            <input name="username" value={profile.username} onChange={handleChange} required />
          </div>

          <div className="profile-field">
            <label><Mail size={17} /> Email Address</label>
            <input type="email" name="email" value={profile.email} onChange={handleChange} required />
          </div>

          <div className="profile-field">
            <label><Phone size={17} /> Phone Number</label>
            <input name="phone" value={profile.phone} onChange={handleChange} placeholder="Enter phone number" />
          </div>

          <div className="profile-field">
            <label><Info size={17} /> About</label>
            <textarea name="about" value={profile.about} onChange={handleChange} rows={3} />
          </div>

          <button type="submit" className="profile-save">
            <Save size={18} />
            Save Changes
          </button>

          {saved && <p className="profile-success">Profile changes saved locally!</p>}
        </form>
      </div>
    </div>
  )
}

export default Profile
