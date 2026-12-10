
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, Mail, Lock, Phone, Eye, EyeOff } from 'lucide-react'

import AuthLayout from '../components/auth/AuthLayout'
import { useAuth } from '../context/AuthContext'

function Register() {
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    username: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    terms: false
  })

  const updateField = (field, value) => {
    setForm(previous => ({
      ...previous,
      [field]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (form.password.length < 8) {
      setMessage('Password must contain at least 8 characters.')
      return
    }

    if (form.password !== form.confirmPassword) {
      setMessage('Passwords do not match.')
      return
    }

    if (!form.terms) {
      setMessage('Please accept the terms and conditions.')
      return
    }

    setSubmitting(true)
    setMessage('')
    try {
      await register({ displayName: form.name, username: form.username, email: form.email, phone: form.phone, password: form.password })
      navigate('/', { replace: true })
    } catch (error) { setMessage(error.response?.data?.message || 'Unable to create your account.') }
    finally { setSubmitting(false) }
  }

  return (
    <AuthLayout
      title="Create Account"
      subtitle="Join Let's Chat and connect with everyone."
    >

      <form className="auth-form" onSubmit={handleSubmit}>

        <label>Full Name</label>
        <div className="auth-input">
          <User size={19} />
          <input
            placeholder="Enter your full name"
            value={form.name}
            onChange={e => updateField('name', e.target.value)}
            required
          />
        </div>

        <label>Username</label>
        <div className="auth-input">
          <User size={19} />
          <input
            placeholder="Choose a username"
            value={form.username}
            onChange={e => updateField('username', e.target.value)}
            required
          />
        </div>

        <label>Email Address</label>
        <div className="auth-input">
          <Mail size={19} />
          <input
            type="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={e => updateField('email', e.target.value)}
            required
          />
        </div>

        <label>Phone Number</label>
        <div className="auth-input">
          <Phone size={19} />
          <input
            type="tel"
            placeholder="Enter your phone number"
            value={form.phone}
            onChange={e => updateField('phone', e.target.value)}
          />
        </div>

        <label>Password</label>
        <div className="auth-input">
          <Lock size={19} />
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Create a password"
            value={form.password}
            onChange={e => updateField('password', e.target.value)}
            required
            minLength={8}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
          </button>
        </div>

        <label>Confirm Password</label>
        <div className="auth-input">
          <Lock size={19} />
          <input
            type="password"
            placeholder="Confirm your password"
            value={form.confirmPassword}
            onChange={e => updateField('confirmPassword', e.target.value)}
            required
          />
        </div>

        <label className="remember-option">
          <input
            type="checkbox"
            checked={form.terms}
            onChange={e => updateField('terms', e.target.checked)}
          />
          I agree to the Terms and Conditions.
        </label>

        {message && (
          <p className="auth-message">{message}</p>
        )}

        <button className="auth-submit" type="submit" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create Account'}
        </button>

      </form>

      <div className="auth-switch">
        Already have an account?
        <Link to="/login"> Login</Link>
      </div>

    </AuthLayout>
  )
}

export default Register
