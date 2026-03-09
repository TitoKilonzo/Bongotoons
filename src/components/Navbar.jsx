import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const NAV_LINKS = [
  { to: '/dashboard', label: 'Home' },
  { to: '/dashboard?genre=Bongo+Movies', label: 'Bongo Movies' },
  { to: '/dashboard?genre=Cartoons', label: 'Cartoons' },
  { to: '/dashboard?genre=Animation', label: 'Animation' },
  { to: '/guide', label: 'Guide' },
]

export default function Navbar({ transparent = false }) {
  const { user, profile, logout, isLoggedIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQ, setSearchQ] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const profileRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = async () => {
    await logout()
    toast.success('Logged out successfully')
    navigate('/')
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQ.trim()) {
      navigate(`/dashboard?search=${encodeURIComponent(searchQ.trim())}`)
      setSearchOpen(false)
      setSearchQ('')
    }
  }

  const navBg = transparent && !scrolled
    ? 'rgba(18,13,26,0)'
    : 'rgba(18,13,26,0.92)'

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 200,
      background: navBg,
      backdropFilter: scrolled || !transparent ? 'blur(24px)' : 'none',
      borderBottom: `1px solid ${scrolled || !transparent ? 'rgba(46,34,64,0.8)' : 'transparent'}`,
      transition: 'all 0.3s ease',
      padding: '0 4vw',
      display: 'flex', alignItems: 'center',
      height: '68px', gap: '1.5rem'
    }}>

      {/* Logo */}
      <Link to={isLoggedIn ? '/dashboard' : '/'} style={{ flexShrink: 0 }}>
        <img src="/logo.png" alt="Bongotoons" style={{ height: '46px' }} />
      </Link>

      {/* Desktop Nav Links */}
      {isLoggedIn && (
        <div className="hide-mobile" style={{ display: 'flex', gap: '0.2rem', flex: 1 }}>
          {NAV_LINKS.map(link => (
            <Link
              key={link.to}
              to={link.to}
              style={{
                color: location.pathname + location.search === link.to ? '#F5F0FF' : '#9B8FB5',
                padding: '0.4rem 0.9rem',
                borderRadius: '8px',
                fontWeight: 700, fontSize: '0.88rem',
                transition: 'all 0.2s',
                background: location.pathname + location.search === link.to
                  ? 'rgba(139,92,246,0.15)' : 'transparent'
              }}
            >{link.label}</Link>
          ))}
        </div>
      )}

      {/* Spacer for non-logged-in */}
      {!isLoggedIn && <div style={{ flex: 1 }} />}

      {/* Right actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>

        {/* Search */}
        {isLoggedIn && (
          <div style={{ position: 'relative' }}>
            {searchOpen ? (
              <form onSubmit={handleSearch} style={{ display: 'flex', alignItems: 'center' }}>
                <input
                  autoFocus
                  value={searchQ}
                  onChange={e => setSearchQ(e.target.value)}
                  placeholder="Search videos..."
                  style={{
                    background: 'rgba(35,27,51,0.9)', border: '1px solid #2E2240',
                    borderRadius: '50px', padding: '0.45rem 1rem',
                    color: '#F5F0FF', fontSize: '0.88rem', width: '220px'
                  }}
                />
                <button type="button" onClick={() => setSearchOpen(false)} style={{
                  background: 'none', color: '#9B8FB5', marginLeft: '0.4rem',
                  fontSize: '1.1rem'
                }}>✕</button>
              </form>
            ) : (
              <button onClick={() => setSearchOpen(true)} style={{
                background: 'rgba(255,255,255,0.06)', border: 'none',
                color: '#9B8FB5', width: '36px', height: '36px',
                borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1rem', transition: 'all 0.2s'
              }}>🔍</button>
            )}
          </div>
        )}

        {isLoggedIn ? (
          <>
            {/* Upload button */}
            <Link to="/upload" className="btn btn-primary btn-sm hide-mobile"
              style={{ textDecoration: 'none' }}>
              + Upload
            </Link>

            {/* Subscription badge */}
            {profile && (
              <span className={`badge badge-${profile.subscription_tier === 'premium' ? 'gold' : profile.subscription_tier === 'basic' ? 'orange' : 'purple'} hide-mobile`}>
                {profile.subscription_tier?.toUpperCase()}
              </span>
            )}

            {/* Profile dropdown */}
            <div ref={profileRef} style={{ position: 'relative' }}>
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                style={{
                  width: '38px', height: '38px', borderRadius: '50%',
                  background: 'linear-gradient(135deg, #D4621A, #E8A832)',
                  border: '2px solid rgba(232,168,50,0.4)',
                  color: 'white', fontWeight: 900, fontSize: '0.9rem',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', transition: 'transform 0.2s'
                }}
              >
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </button>

              {profileOpen && (
                <div style={{
                  position: 'absolute', right: 0, top: '48px',
                  background: '#1C1528', border: '1px solid #2E2240',
                  borderRadius: '14px', padding: '0.5rem',
                  minWidth: '220px', zIndex: 300,
                  boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
                  animation: 'fadeUp 0.2s ease'
                }}>
                  <div style={{ padding: '0.8rem 1rem 0.6rem', borderBottom: '1px solid #2E2240' }}>
                    <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{user?.name}</div>
                    <div style={{ color: '#9B8FB5', fontSize: '0.78rem' }}>{user?.email}</div>
                  </div>
                  {[
                    { to: '/profile', icon: '👤', label: 'My Profile' },
                    { to: '/upload', icon: '📤', label: 'Upload Video' },
                    { to: '/subscription', icon: '💎', label: 'Subscription' },
                    { to: '/guide', icon: '📖', label: 'Help & Guide' },
                  ].map(item => (
                    <Link key={item.to} to={item.to}
                      onClick={() => setProfileOpen(false)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '0.7rem',
                        padding: '0.65rem 1rem', borderRadius: '8px',
                        color: '#F5F0FF', fontSize: '0.88rem', fontWeight: 600,
                        transition: 'background 0.15s'
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      {item.icon} {item.label}
                    </Link>
                  ))}
                  <div style={{ borderTop: '1px solid #2E2240', marginTop: '0.3rem', paddingTop: '0.3rem' }}>
                    <Link to="/" onClick={() => setProfileOpen(false)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '0.7rem',
                        padding: '0.65rem 1rem', borderRadius: '8px',
                        color: '#9B8FB5', fontSize: '0.88rem', fontWeight: 600
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >🌐 Back to Website</Link>
                    <button onClick={handleLogout}
                      style={{
                        width: '100%', display: 'flex', alignItems: 'center', gap: '0.7rem',
                        padding: '0.65rem 1rem', borderRadius: '8px', background: 'none',
                        color: '#EF4444', fontSize: '0.88rem', fontWeight: 600,
                        cursor: 'pointer', transition: 'background 0.15s'
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >🚪 Sign Out</button>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <Link to="/" style={{
              color: '#9B8FB5', fontWeight: 700, fontSize: '0.9rem',
              padding: '0.4rem 0.8rem', borderRadius: '8px',
              transition: 'color 0.2s'
            }}>Home</Link>
            <Link to="/login" className="btn btn-secondary btn-sm" style={{ textDecoration: 'none' }}>
              Sign In
            </Link>
            <Link to="/signup" className="btn btn-primary btn-sm" style={{ textDecoration: 'none' }}>
              Sign Up Free
            </Link>
          </>
        )}

        {/* Mobile hamburger */}
        <button
          className="hide-desktop"
          onClick={() => setMenuOpen(!menuOpen)}
          style={{
            background: 'rgba(255,255,255,0.06)', border: 'none',
            color: '#F5F0FF', width: '36px', height: '36px',
            borderRadius: '8px', fontSize: '1rem',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}
        >{menuOpen ? '✕' : '☰'}</button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div style={{
          position: 'fixed', top: '68px', left: 0, right: 0,
          background: 'rgba(18,13,26,0.98)',
          backdropFilter: 'blur(24px)',
          borderBottom: '1px solid #2E2240',
          zIndex: 199, padding: '1rem 4vw 1.5rem',
          display: 'flex', flexDirection: 'column', gap: '0.3rem',
          animation: 'fadeIn 0.2s ease'
        }}>
          {isLoggedIn
            ? NAV_LINKS.map(link => (
                <Link key={link.to} to={link.to} onClick={() => setMenuOpen(false)}
                  style={{
                    color: '#F5F0FF', padding: '0.8rem 1rem',
                    borderRadius: '10px', fontWeight: 700, fontSize: '0.95rem'
                  }}>
                  {link.label}
                </Link>
              ))
            : <>
                <Link to="/login" onClick={() => setMenuOpen(false)}
                  className="btn btn-secondary"
                  style={{ textDecoration: 'none', width: '100%', marginBottom: '0.5rem' }}>
                  Sign In
                </Link>
                <Link to="/signup" onClick={() => setMenuOpen(false)}
                  className="btn btn-primary"
                  style={{ textDecoration: 'none', width: '100%' }}>
                  Sign Up Free
                </Link>
              </>
          }
          {isLoggedIn && (
            <button onClick={handleLogout} style={{
              background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
              color: '#EF4444', padding: '0.8rem', borderRadius: '10px',
              fontWeight: 700, marginTop: '0.5rem', fontSize: '0.9rem',
              cursor: 'pointer'
            }}>🚪 Sign Out</button>
          )}
        </div>
      )}
    </nav>
  )
}
