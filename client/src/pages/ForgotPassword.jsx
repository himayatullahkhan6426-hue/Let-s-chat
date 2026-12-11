
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Mail } from 'lucide-react'

import AuthLayout from '../components/auth/AuthLayout'

function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    setMessage('Password recovery will be connected to the backend soon.')
  }

  return (
    <AuthLayout
      title="Forgot Password?"
      subtitle="Enter your email address to recover your account."
    >

      <form className="auth-form" onSubmit={handleSubmit}>

        <label>Email Address</label>

        <div className="auth-input">
          <Mail size={19} />

          <input
            type="email"
            placeholder="Enter your registered email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
        </div>

        {message && (
          <p className="auth-message">{message}</p>
        )}

        <button className="auth-submit" type="submit">
          Recover Account
        </button>

      </form>

      <div className="auth-switch">
        <Link to="/login">
          <ArrowLeft size={15} />
          Back to Login
        </Link>
      </div>

    </AuthLayout>
  )
}

export default ForgotPassword
