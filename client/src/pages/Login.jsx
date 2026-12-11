
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Phone, Lock } from 'lucide-react'

import AuthLayout from '../components/auth/AuthLayout'
import { useAuth } from '../context/AuthContext'

function Login() {
  const [showPassword, setShowPassword] = useState(false)

  const [form, setForm] = useState({
    phone: '',
    password: '',
    remember: false
  })

  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleSubmit = async (e) => {
    e.preventDefault()

    setSubmitting(true)
    setMessage('')

    try {
      await login(form.phone, form.password)

      navigate(
        location.state?.from?.pathname || '/',
        { replace: true }
      )
    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Unable to sign in.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome Back!"
      subtitle="Login to continue using Let's Chat."
    >
      <form className="auth-form" onSubmit={handleSubmit}>

        <label>Phone Number</label>

        <div className="auth-input">
          <Phone size={19} />

          <input
            type="tel"
            placeholder="Enter your phone number"
            value={form.phone}
            onChange={e => setForm({
              ...form,
              phone: e.target.value
            })}
            required
          />
        </div>

        <div className="password-label">
          <label>Password</label>
          <Link to="/forgot-password">Forgot password?</Link>
        </div>

        <div className="auth-input">
          <Lock size={19} />

          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter your password"
            value={form.password}
            onChange={e => setForm({
              ...form,
              password: e.target.value
            })}
            required
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label="Toggle password visibility"
          >
            {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
          </button>
        </div>

        <label className="remember-option">
          <input
            type="checkbox"
            checked={form.remember}
            onChange={e => setForm({
              ...form,
              remember: e.target.checked
            })}
          />
          Remember me
        </label>

        {message && (
          <p className="auth-message">{message}</p>
        )}

        <button
          className="auth-submit"
          type="submit"
          disabled={submitting}
        >
          {submitting ? 'Signing in…' : 'Login to Account'}
        </button>

      </form>

      <div className="auth-switch">
        Don't have an account?
        <Link to="/register"> Create Account</Link>
      </div>
    </AuthLayout>
  )
}

export default Login
