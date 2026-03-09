import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Link } from 'react-router-dom'

export function ProtectedRoute({ children }) {
  const { isLoggedIn, loading } = useAuth()

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center',
        justifyContent: 'center', background: '#120D1A'
      }}>
        <div style={{ textAlign: 'center' }}>
          <img src="/logo.png" alt="Bongotoons" style={{ height: '60px', marginBottom: '1.5rem' }}/>
          <div style={{
            width: '40px', height: '40px', border: '3px solid #2E2240',
            borderTopColor: '#E8A832', borderRadius: '50%',
            animation: 'spin 0.8s linear infinite', margin: '0 auto'
          }}/>
        </div>
      </div>
    )
  }

  return isLoggedIn ? children : <Navigate to="/login" replace />
}

export function Footer() {
  return (
    <footer style={{
      background: '#1C1528',
      borderTop: '1px solid #2E2240',
      padding: '3rem 6vw',
      marginTop: '4rem',
      position: 'relative', zIndex: 2
    }}>
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: '2rem',
        justifyContent: 'space-between', alignItems: 'flex-start',
        marginBottom: '2.5rem'
      }}>
        <div>
          <img src="/logo.png" alt="Bongotoons" style={{ height: '50px', marginBottom: '0.8rem' }}/>
          <p style={{ color: '#9B8FB5', fontSize: '0.88rem', maxWidth: '260px', lineHeight: 1.6 }}>
            Africa's premier streaming platform for Bongo movies, cartoons and animations.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '4rem', flexWrap: 'wrap' }}>
          {[
            { title: 'Platform', links: [['Dashboard', '/dashboard'], ['Upload', '/upload'], ['Subscription', '/subscription']] },
            { title: 'Support', links: [['Guide', '/guide'], ['Profile', '/profile'], ['Home', '/']] },
          ].map(col => (
            <div key={col.title}>
              <div style={{ fontWeight: 900, fontSize: '0.78rem', letterSpacing: '1.5px',
                textTransform: 'uppercase', color: '#5A4F72', marginBottom: '0.9rem' }}>
                {col.title}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {col.links.map(([label, to]) => (
                  <Link key={to} to={to} style={{
                    color: '#9B8FB5', fontSize: '0.88rem', fontWeight: 600,
                    transition: 'color 0.2s'
                  }}
                  onMouseEnter={e => e.currentTarget.style.color = '#E8A832'}
                  onMouseLeave={e => e.currentTarget.style.color = '#9B8FB5'}
                  >{label}</Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div style={{
        borderTop: '1px solid #2E2240', paddingTop: '1.5rem',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        flexWrap: 'wrap', gap: '0.5rem'
      }}>
        <p style={{ color: '#5A4F72', fontSize: '0.82rem' }}>
          © 2026 Bongotoons. Born in Bongo. Built for the World.
        </p>
        <p style={{ color: '#5A4F72', fontSize: '0.78rem', fontStyle: 'italic' }}>
          Powered by Appwrite · React · Vite
        </p>
      </div>
    </footer>
  )
}
