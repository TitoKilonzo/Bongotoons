import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import AnimatedBg from '../components/AnimatedBg'
import toast from 'react-hot-toast'

function AuthCard({ children, title, subtitle, footer }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', padding: '2rem', position: 'relative' }}>
      <AnimatedBg variant="default" />
      <div style={{ position: 'relative', zIndex: 2, width: '100%', maxWidth: '440px' }}>
        <Link to="/" style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
          <img src="/logo.png" alt="Bongotoons" style={{ height: '60px' }}/>
        </Link>
        <div style={{
          background: 'rgba(28,21,40,0.92)', backdropFilter: 'blur(20px)',
          border: '1px solid #2E2240', borderRadius: '20px',
          padding: '2.5rem', animation: 'fadeUp 0.5s ease'
        }}>
          <h1 style={{ fontWeight: 900, fontSize: '1.6rem', marginBottom: '0.4rem' }}>{title}</h1>
          <p style={{ color: '#9B8FB5', fontSize: '0.9rem', marginBottom: '2rem' }}>{subtitle}</p>
          {children}
        </div>
        {footer && <div style={{ textAlign: 'center', marginTop: '1.5rem', color: '#9B8FB5', fontSize: '0.88rem' }}>
          {footer}
        </div>}
        <div style={{ textAlign: 'center', marginTop: '1rem' }}>
          <Link to="/" style={{ color: '#5A4F72', fontSize: '0.8rem', transition: 'color 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.color = '#E8A832'}
            onMouseLeave={e => e.currentTarget.style.color = '#5A4F72'}>
            ← Back to Website
          </Link>
        </div>
      </div>
    </div>
  )
}

export function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const validate = () => {
    const e = {}
    if (!form.email.includes('@')) e.email = 'Enter a valid email'
    if (form.password.length < 6) e.password = 'Password must be at least 6 characters'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      await login(form.email, form.password)
      toast.success('Welcome back! 🎬')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.message || 'Invalid email or password')
    } finally {
      setLoading(false)
    }
  }

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: '' })) }

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to continue streaming"
      footer={<>Don't have an account? <Link to="/signup" style={{ color: '#E8A832', fontWeight: 700 }}>Sign up free</Link></>}
    >
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
        <div className="form-group">
          <label className="form-label">Email</label>
          <input className="form-input" type="email" placeholder="you@example.com"
            value={form.email} onChange={e => set('email', e.target.value)} required/>
          {errors.email && <span className="form-error">{errors.email}</span>}
        </div>
        <div className="form-group">
          <label className="form-label">Password</label>
          <input className="form-input" type="password" placeholder="••••••••"
            value={form.password} onChange={e => set('password', e.target.value)} required/>
          {errors.password && <span className="form-error">{errors.password}</span>}
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}
          style={{ width: '100%', marginTop: '0.5rem' }}>
          {loading ? 'Signing in...' : 'Sign In'}
        </button>

        {/* Demo hint */}
        <div style={{
          background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.25)',
          borderRadius: '10px', padding: '0.9rem', fontSize: '0.8rem', color: '#9B8FB5'
        }}>
          <strong style={{ color: '#E8A832' }}>Demo mode:</strong> Create an account to test all features.
          Appwrite config needed for full functionality — see .env.example
        </div>
      </form>
    </AuthCard>
  )
}

export function Signup() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const [agreed, setAgreed] = useState(false)

  const validate = () => {
    const e = {}
    if (form.name.trim().length < 2) e.name = 'Name must be at least 2 characters'
    if (!form.email.includes('@')) e.email = 'Enter a valid email'
    if (form.password.length < 8) e.password = 'Password must be at least 8 characters'
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match'
    if (!agreed) e.agreed = 'Please agree to the terms'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      await register(form.email, form.password, form.name.trim())
      toast.success(`Welcome to Bongotoons, ${form.name}! 🎉`)
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.message || 'Registration failed. Try a different email.')
    } finally {
      setLoading(false)
    }
  }

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: '' })) }

  return (
    <AuthCard
      title="Create your account"
      subtitle="Free to start — 3 videos daily with no card needed"
      footer={<>Already have an account? <Link to="/login" style={{ color: '#E8A832', fontWeight: 700 }}>Sign in</Link></>}
    >
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="form-group">
          <label className="form-label">Full Name</label>
          <input className="form-input" type="text" placeholder="Your name"
            value={form.name} onChange={e => set('name', e.target.value)} required/>
          {errors.name && <span className="form-error">{errors.name}</span>}
        </div>
        <div className="form-group">
          <label className="form-label">Email</label>
          <input className="form-input" type="email" placeholder="you@example.com"
            value={form.email} onChange={e => set('email', e.target.value)} required/>
          {errors.email && <span className="form-error">{errors.email}</span>}
        </div>
        <div className="form-group">
          <label className="form-label">Password</label>
          <input className="form-input" type="password" placeholder="Min. 8 characters"
            value={form.password} onChange={e => set('password', e.target.value)} required/>
          {errors.password && <span className="form-error">{errors.password}</span>}
        </div>
        <div className="form-group">
          <label className="form-label">Confirm Password</label>
          <input className="form-input" type="password" placeholder="Repeat password"
            value={form.confirm} onChange={e => set('confirm', e.target.value)} required/>
          {errors.confirm && <span className="form-error">{errors.confirm}</span>}
        </div>

        {/* Free tier info */}
        <div style={{
          background: 'rgba(232,168,50,0.08)', border: '1px solid rgba(232,168,50,0.2)',
          borderRadius: '10px', padding: '0.9rem', fontSize: '0.82rem', color: '#9B8FB5'
        }}>
          <div style={{ color: '#E8A832', fontWeight: 800, marginBottom: '0.3rem' }}>🎁 Free Plan Includes:</div>
          ✓ 3 videos per day &nbsp; ✓ SD quality &nbsp; ✓ No credit card needed
        </div>

        <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.7rem',
          cursor: 'pointer', fontSize: '0.82rem', color: '#9B8FB5', lineHeight: 1.5 }}>
          <input type="checkbox" checked={agreed} onChange={e => { setAgreed(e.target.checked); setErrors(er => ({...er, agreed:''})) }}
            style={{ marginTop: '3px', accentColor: '#E8A832' }}/>
          I agree to the Terms of Service and Privacy Policy
        </label>
        {errors.agreed && <span className="form-error">{errors.agreed}</span>}

        <button type="submit" className="btn btn-primary" disabled={loading}
          style={{ width: '100%', marginTop: '0.3rem' }}>
          {loading ? 'Creating account...' : '🚀 Create Free Account'}
        </button>
      </form>
    </AuthCard>
  )
}
