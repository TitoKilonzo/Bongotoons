import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import AnimatedBg from '../components/AnimatedBg'
import { Footer } from '../components/ProtectedRoute'
import { profileService, SUBSCRIPTION_PLANS } from '../lib/appwrite'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

// ── SUBSCRIPTION PAGE ────────────────────────────────────────────────
export function Subscription() {
  const { user, profile, refreshProfile, tier } = useAuth()
  const [loading, setLoading] = useState(null)

  const handleUpgrade = async (planKey) => {
    if (!user) { window.location.href = '/signup'; return }
    if (planKey === tier) { toast('You already have this plan!'); return }
    setLoading(planKey)
    try {
      // For demo: instant upgrade. In production, connect Stripe here.
      await profileService.upgradeSubscription(user.$id, planKey)
      await refreshProfile()
      toast.success(`Upgraded to ${SUBSCRIPTION_PLANS[planKey].name}! 🎉`)
    } catch (err) {
      // Demo fallback
      toast.success(`Demo: Plan set to ${planKey} (configure Appwrite for real upgrades)`)
    } finally {
      setLoading(null)
    }
  }

  return (
    <div style={{ minHeight:'100vh', background:'#120D1A', position:'relative' }}>
      <AnimatedBg variant="default" />
      <div style={{ position:'relative', zIndex:2 }}>
        <Navbar />
        <div style={{ maxWidth:'900px', margin:'0 auto', padding:'4rem 4vw' }}>
          <div style={{ textAlign:'center', marginBottom:'3.5rem' }}>
            <div className="sec-eyebrow" style={{ justifyContent:'center' }}>Pricing</div>
            <h1 style={{ fontWeight:900, fontSize:'clamp(2rem,4vw,3rem)', marginBottom:'0.8rem' }}>
              Choose Your Plan
            </h1>
            <p style={{ color:'#9B8FB5', fontSize:'1rem', maxWidth:'480px', margin:'0 auto', lineHeight:1.7 }}>
              Start free. Upgrade anytime. Cancel at any time.
            </p>
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(240px, 1fr))', gap:'1.2rem' }}>
            {Object.entries(SUBSCRIPTION_PLANS).map(([key, plan]) => {
              const isCurrent = tier === key
              const isPopular = key === 'basic'
              return (
                <div key={key} style={{
                  background:'#231B33', borderRadius:'16px', padding:'2rem',
                  border: isCurrent ? `2px solid ${plan.color}` : isPopular ? `1px solid ${plan.color}66` : '1px solid #2E2240',
                  position:'relative', overflow:'hidden',
                  transform: isPopular ? 'scale(1.03)' : 'scale(1)',
                  boxShadow: isPopular ? '0 20px 60px rgba(0,0,0,0.4)' : 'none',
                  animation:'fadeUp 0.5s ease both'
                }}>
                  {isPopular && (
                    <div style={{
                      position:'absolute', top:'1rem', right:'1rem',
                      background:'linear-gradient(135deg,#D4621A,#E8A832)',
                      color:'white', fontSize:'0.62rem', fontWeight:900,
                      padding:'0.18rem 0.6rem', borderRadius:'50px',
                      letterSpacing:'0.8px', textTransform:'uppercase'
                    }}>POPULAR</div>
                  )}
                  {isCurrent && (
                    <div style={{
                      position:'absolute', top:'1rem', left:'1rem',
                      background:'rgba(16,185,129,0.15)', border:'1px solid rgba(16,185,129,0.3)',
                      color:'#10B981', fontSize:'0.62rem', fontWeight:900,
                      padding:'0.18rem 0.6rem', borderRadius:'50px'
                    }}>CURRENT PLAN</div>
                  )}

                  <div style={{ marginTop: (isCurrent || isPopular) ? '1.5rem' : '0' }}>
                    <div style={{ fontWeight:900, fontSize:'1.3rem', marginBottom:'0.3rem' }}>{plan.name}</div>
                    <div style={{ marginBottom:'1.5rem' }}>
                      <span style={{ fontWeight:900, fontSize:'2.4rem', color: plan.color }}>
                        {plan.price === 0 ? 'Free' : `KES ${plan.price}`}
                      </span>
                      {plan.price > 0 && <span style={{ color:'#9B8FB5', fontSize:'0.88rem' }}>/month</span>}
                    </div>

                    <div style={{ display:'flex', flexDirection:'column', gap:'0.6rem', marginBottom:'1.8rem' }}>
                      {plan.features.map((f, i) => (
                        <div key={i} style={{ display:'flex', alignItems:'flex-start', gap:'0.5rem',
                          color:'#9B8FB5', fontSize:'0.88rem' }}>
                          <span style={{ color:'#10B981', flexShrink:0, marginTop:'1px' }}>✓</span>
                          {f}
                        </div>
                      ))}
                    </div>

                    <button
                      onClick={() => handleUpgrade(key)}
                      disabled={isCurrent || loading === key}
                      className="btn"
                      style={{
                        width:'100%',
                        background: isCurrent ? 'rgba(255,255,255,0.06)'
                          : `linear-gradient(135deg, ${plan.color}, ${plan.color}dd)`,
                        color: isCurrent ? '#9B8FB5' : 'white',
                        opacity: isCurrent ? 0.6 : 1,
                        cursor: isCurrent ? 'default' : 'pointer'
                      }}
                    >
                      {loading === key ? 'Processing...'
                        : isCurrent ? 'Current Plan'
                        : key === 'free' ? 'Downgrade'
                        : `Upgrade to ${plan.name}`}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Payment note */}
          <div style={{
            marginTop:'2rem', textAlign:'center',
            background:'rgba(35,27,51,0.5)', borderRadius:'14px',
            padding:'1.5rem', border:'1px solid #2E2240'
          }}>
            <div style={{ fontWeight:800, marginBottom:'0.4rem' }}>💳 Demo Mode — Payments</div>
            <p style={{ color:'#9B8FB5', fontSize:'0.88rem', lineHeight:1.6 }}>
              This is a demo. For real payments, integrate{' '}
              <strong style={{ color:'#E8A832' }}>Stripe</strong> (free test mode) or{' '}
              <strong style={{ color:'#E8A832' }}>M-Pesa Daraja API</strong> (free sandbox).
              See the <Link to="/guide" style={{ color:'#8B5CF6' }}>Guide</Link> for setup instructions.
            </p>
          </div>
        </div>
        <Footer />
      </div>
    </div>
  )
}

// ── GUIDE PAGE ───────────────────────────────────────────────────────
const GUIDE_SECTIONS = [
  {
    icon: '🚀', title: 'Getting Started',
    items: [
      { q: 'How do I create an account?', a: 'Click "Sign Up Free" on the homepage. Enter your name, email and password. No credit card needed — you get 3 free videos per day immediately.' },
      { q: 'What can I watch for free?', a: 'Free accounts can watch 3 videos per day in SD quality. The limit resets every day at midnight. Upgrade to Basic or Premium for unlimited streaming.' },
      { q: 'How do I sign in?', a: 'Click "Sign In" and enter your email and password. If you forget your password, use the "Forgot Password" link to reset it via email.' },
    ]
  },
  {
    icon: '▶️', title: 'Streaming & Watching',
    items: [
      { q: 'What devices can I watch on?', a: 'Bongotoons works on any modern web browser — Chrome, Firefox, Safari, Edge. This includes phones, tablets, laptops, and smart TVs with a browser.' },
      { q: 'What video quality is available?', a: 'Free: SD (480p). Basic: HD (720p). Premium: 4K where available. Quality adjusts automatically based on your connection speed.' },
      { q: 'Why is a video not playing?', a: 'Check your internet connection. Make sure you have the right subscription tier for premium content. Try refreshing the page or clearing your browser cache.' },
    ]
  },
  {
    icon: '📤', title: 'Uploading Content',
    items: [
      { q: 'Who can upload videos?', a: 'Basic subscribers can upload up to 5 videos per month. Premium subscribers have unlimited uploads. Free accounts cannot upload.' },
      { q: 'What video formats are supported?', a: 'We accept MP4, MOV, AVI, MKV, and most common video formats. Maximum file size is 1GB (Appwrite Cloud free tier limit). For larger files, use a paid tier.' },
      { q: 'How long does upload take?', a: 'Depends on your file size and internet speed. A 100MB video typically takes 1-3 minutes. Do not close the browser during upload.' },
    ]
  },
  {
    icon: '⚙️', title: 'For Developers (Appwrite Setup)',
    items: [
      { q: 'How do I set up the backend?', a: '1. Create a free account at cloud.appwrite.io\n2. Create a new project\n3. Copy your Project ID to .env\n4. Create database "bongotoons_db"\n5. Create collections: videos, user_profiles, comments\n6. Create storage buckets: videos_bucket, thumbnails_bucket\n7. Set permissions to allow authenticated reads/writes' },
      { q: 'What are the Appwrite collection attributes?', a: 'videos: title(str), description(str), genre(str), video_file_id(str), thumbnail_id(str), uploader_id(str), uploader_name(str), duration(int), views(int), likes(int), is_premium(bool), status(str), created_at(str)\nuser_profiles: user_id(str), username(str), email(str), subscription_tier(str), watch_count(int), bio(str), joined_at(str)' },
      { q: 'Is this production-ready?', a: 'This app is demo-quality and production-capable with proper Appwrite configuration. For scaling to 100K+ users, use Appwrite Cloud Pro or self-host on a VPS. Enable CDN for video delivery.' },
    ]
  },
]

export function Guide() {
  const [openItems, setOpenItems] = useState({})
  const toggle = (key) => setOpenItems(s => ({ ...s, [key]: !s[key] }))

  return (
    <div style={{ minHeight:'100vh', background:'#120D1A', position:'relative' }}>
      <AnimatedBg variant="default" />
      <div style={{ position:'relative', zIndex:2 }}>
        <Navbar />
        <div style={{ maxWidth:'820px', margin:'0 auto', padding:'4rem 4vw' }}>
          <div style={{ marginBottom:'3rem' }}>
            <div className="sec-eyebrow">Documentation</div>
            <h1 style={{ fontWeight:900, fontSize:'2.2rem', marginBottom:'0.5rem' }}>Help & Guide</h1>
            <p style={{ color:'#9B8FB5', lineHeight:1.7 }}>
              Everything you need to know about using Bongotoons.
            </p>
          </div>

          {GUIDE_SECTIONS.map((section, si) => (
            <div key={si} style={{ marginBottom:'2.5rem', animation:`fadeUp 0.5s ${si*0.1}s ease both` }}>
              <h2 style={{ fontWeight:900, fontSize:'1.2rem', marginBottom:'1rem',
                display:'flex', alignItems:'center', gap:'0.5rem',
                color:'#E8A832' }}>
                {section.icon} {section.title}
              </h2>
              <div style={{ display:'flex', flexDirection:'column', gap:'0.5rem' }}>
                {section.items.map((item, ii) => {
                  const key = `${si}-${ii}`
                  const open = openItems[key]
                  return (
                    <div key={ii} style={{
                      background:'#231B33', border:`1px solid ${open ? 'rgba(139,92,246,0.35)' : '#2E2240'}`,
                      borderRadius:'12px', overflow:'hidden', transition:'border-color 0.2s'
                    }}>
                      <button onClick={() => toggle(key)} style={{
                        width:'100%', display:'flex', alignItems:'center', justifyContent:'space-between',
                        padding:'1.1rem 1.3rem', background:'none', border:'none', cursor:'pointer',
                        color:'#F5F0FF', fontWeight:800, fontSize:'0.92rem', textAlign:'left', gap:'1rem'
                      }}>
                        {item.q}
                        <span style={{ color:'#9B8FB5', flexShrink:0, transform: open ? 'rotate(180deg)' : 'none',
                          transition:'transform 0.2s' }}>▾</span>
                      </button>
                      {open && (
                        <div style={{ padding:'0 1.3rem 1.1rem', color:'#9B8FB5', fontSize:'0.9rem',
                          lineHeight:1.7, borderTop:'1px solid #2E2240', paddingTop:'0.9rem',
                          whiteSpace:'pre-line' }}>
                          {item.a}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}

          {/* Quick links */}
          <div style={{
            background:'rgba(139,92,246,0.08)', border:'1px solid rgba(139,92,246,0.2)',
            borderRadius:'14px', padding:'1.5rem', marginTop:'2rem'
          }}>
            <div style={{ fontWeight:900, marginBottom:'0.8rem', fontSize:'1rem' }}>
              🔗 Quick Links
            </div>
            <div style={{ display:'flex', flexWrap:'wrap', gap:'0.6rem' }}>
              {[
                ['📺 Browse Videos', '/dashboard'],
                ['📤 Upload Content', '/upload'],
                ['💎 Subscription Plans', '/subscription'],
                ['👤 My Profile', '/profile'],
                ['🏠 Back to Homepage', '/'],
              ].map(([label, to]) => (
                <Link key={to} to={to} style={{
                  padding:'0.45rem 1rem', background:'rgba(255,255,255,0.06)',
                  borderRadius:'50px', color:'#9B8FB5', fontSize:'0.85rem',
                  fontWeight:700, transition:'all 0.2s', border:'1px solid #2E2240',
                  textDecoration:'none'
                }}
                onMouseEnter={e => { e.currentTarget.style.color='#F5F0FF'; e.currentTarget.style.borderColor='#8B5CF6' }}
                onMouseLeave={e => { e.currentTarget.style.color='#9B8FB5'; e.currentTarget.style.borderColor='#2E2240' }}
                >{label}</Link>
              ))}
            </div>
          </div>
        </div>
        <Footer />
      </div>
    </div>
  )
}

// ── PROFILE PAGE ─────────────────────────────────────────────────────
export function Profile() {
  const { user, profile, refreshProfile, logout } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState('info')
  const [editMode, setEditMode] = useState(false)
  const [bio, setBio] = useState(profile?.bio || '')
  const [saving, setSaving] = useState(false)
  const [myVideos, setMyVideos] = useState([])

  const handleSave = async () => {
    setSaving(true)
    try {
      await profileService.updateProfile(user.$id, { bio })
      await refreshProfile()
      toast.success('Profile updated!')
      setEditMode(false)
    } catch {
      toast.success('Profile saved (demo mode)')
      setEditMode(false)
    } finally { setSaving(false) }
  }

  const tierColors = { free:'#5A4F72', basic:'#D4621A', premium:'#E8A832' }
  const tierBg = { free:'rgba(90,79,114,0.15)', basic:'rgba(212,98,26,0.15)', premium:'rgba(232,168,50,0.15)' }
  const t = profile?.subscription_tier || 'free'

  return (
    <div style={{ minHeight:'100vh', background:'#120D1A', position:'relative' }}>
      <AnimatedBg variant="default" />
      <div style={{ position:'relative', zIndex:2 }}>
        <Navbar />
        <div style={{ maxWidth:'820px', margin:'0 auto', padding:'3rem 4vw' }}>

          {/* Profile header */}
          <div style={{
            background:'#231B33', borderRadius:'16px', padding:'2rem',
            display:'flex', gap:'1.5rem', alignItems:'flex-start',
            flexWrap:'wrap', marginBottom:'2rem',
            border:'1px solid #2E2240', animation:'fadeUp 0.5s ease'
          }}>
            <div style={{
              width:'72px', height:'72px', borderRadius:'50%', flexShrink:0,
              background:'linear-gradient(135deg, #D4621A, #E8A832)',
              display:'flex', alignItems:'center', justifyContent:'center',
              fontSize:'1.8rem', fontWeight:900, color:'white',
              border:'3px solid rgba(232,168,50,0.3)'
            }}>{user?.name?.[0]?.toUpperCase()}</div>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:900, fontSize:'1.4rem' }}>{user?.name}</div>
              <div style={{ color:'#9B8FB5', fontSize:'0.88rem', marginBottom:'0.6rem' }}>{user?.email}</div>
              <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap' }}>
                <span style={{
                  padding:'0.25rem 0.8rem', borderRadius:'50px',
                  background: tierBg[t], color: tierColors[t],
                  fontSize:'0.72rem', fontWeight:900, textTransform:'uppercase',
                  letterSpacing:'0.8px'
                }}>💎 {t} plan</span>
                <span style={{ color:'#9B8FB5', fontSize:'0.8rem', display:'flex', alignItems:'center', gap:'0.3rem' }}>
                  📅 Joined {profile?.joined_at ? new Date(profile.joined_at).toLocaleDateString('en-GB',{month:'short',year:'numeric'}) : 'N/A'}
                </span>
              </div>
            </div>
            <Link to="/subscription" className="btn btn-primary btn-sm" style={{ textDecoration:'none' }}>
              Upgrade Plan
            </Link>
          </div>

          {/* Tabs */}
          <div style={{ display:'flex', gap:'0.3rem', marginBottom:'1.5rem' }}>
            {[['info','Profile Info'],['stats','Stats']].map(([k,l]) => (
              <button key={k} onClick={() => setTab(k)} style={{
                padding:'0.55rem 1.2rem', borderRadius:'50px',
                fontWeight:800, fontSize:'0.85rem', border:'none', cursor:'pointer',
                background: tab===k ? 'linear-gradient(135deg,#D4621A,#E8A832)' : 'rgba(255,255,255,0.06)',
                color: tab===k ? 'white' : '#9B8FB5'
              }}>{l}</button>
            ))}
          </div>

          {tab === 'info' && (
            <div style={{ background:'#231B33', borderRadius:'16px', padding:'2rem',
              border:'1px solid #2E2240', animation:'fadeUp 0.4s ease' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' }}>
                <h3 style={{ fontWeight:900, fontSize:'1.1rem' }}>Profile Information</h3>
                <button onClick={() => setEditMode(!editMode)} className="btn btn-ghost btn-sm">
                  {editMode ? '✕ Cancel' : '✏️ Edit'}
                </button>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
                <div>
                  <div className="form-label" style={{ marginBottom:'0.3rem' }}>Display Name</div>
                  <div style={{ padding:'0.8rem 1rem', background:'rgba(255,255,255,0.03)',
                    borderRadius:'10px', border:'1px solid #2E2240', fontSize:'0.95rem' }}>
                    {user?.name}
                  </div>
                </div>
                <div>
                  <div className="form-label" style={{ marginBottom:'0.3rem' }}>Email</div>
                  <div style={{ padding:'0.8rem 1rem', background:'rgba(255,255,255,0.03)',
                    borderRadius:'10px', border:'1px solid #2E2240', fontSize:'0.95rem', color:'#9B8FB5' }}>
                    {user?.email}
                  </div>
                </div>
                <div>
                  <div className="form-label" style={{ marginBottom:'0.3rem' }}>Bio</div>
                  {editMode
                    ? <textarea className="form-textarea" value={bio}
                        onChange={e => setBio(e.target.value)}
                        placeholder="Tell viewers about yourself..."/>
                    : <div style={{ padding:'0.8rem 1rem', background:'rgba(255,255,255,0.03)',
                        borderRadius:'10px', border:'1px solid #2E2240', fontSize:'0.95rem',
                        color: profile?.bio ? '#F5F0FF' : '#5A4F72', minHeight:'60px' }}>
                        {profile?.bio || 'No bio set yet...'}
                      </div>
                  }
                </div>
                {editMode && (
                  <button onClick={handleSave} className="btn btn-primary" disabled={saving}>
                    {saving ? 'Saving...' : '💾 Save Changes'}
                  </button>
                )}
              </div>
            </div>
          )}

          {tab === 'stats' && (
            <div style={{ animation:'fadeUp 0.4s ease' }}>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))', gap:'1rem', marginBottom:'1.5rem' }}>
                {[
                  { icon:'👁', label:'Videos Watched Today', val: profile?.watch_count || 0 },
                  { icon:'🎬', label:'Subscription', val: (profile?.subscription_tier || 'free').toUpperCase() },
                  { icon:'📅', label:'Member Since', val: profile?.joined_at ? new Date(profile.joined_at).getFullYear() : 'N/A' },
                ].map((s,i) => (
                  <div key={i} style={{ background:'#231B33', borderRadius:'14px', padding:'1.5rem',
                    border:'1px solid #2E2240', textAlign:'center' }}>
                    <div style={{ fontSize:'2rem', marginBottom:'0.5rem' }}>{s.icon}</div>
                    <div style={{ fontWeight:900, fontSize:'1.4rem', background:'linear-gradient(135deg,#E8A832,#D4621A)',
                      WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>
                      {s.val}
                    </div>
                    <div style={{ color:'#9B8FB5', fontSize:'0.78rem', marginTop:'0.2rem', fontWeight:700,
                      textTransform:'uppercase', letterSpacing:'0.8px' }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Danger zone */}
          <div style={{ marginTop:'2rem', padding:'1.5rem', background:'rgba(239,68,68,0.05)',
            border:'1px solid rgba(239,68,68,0.15)', borderRadius:'14px' }}>
            <div style={{ fontWeight:900, color:'#EF4444', marginBottom:'0.8rem' }}>Sign Out</div>
            <button onClick={async () => { await logout(); navigate('/') }} className="btn btn-danger btn-sm">
              🚪 Sign Out of Bongotoons
            </button>
          </div>
        </div>
        <Footer />
      </div>
    </div>
  )
}
