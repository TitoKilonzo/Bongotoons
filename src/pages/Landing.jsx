import { Link } from 'react-router-dom'
import AnimatedBg from '../components/AnimatedBg'
import Navbar from '../components/Navbar'
import { Footer } from '../components/ProtectedRoute'

const FEATURES = [
  { icon: '🎬', title: 'Bongo Movies', desc: 'Stream the best East African cinema — drama, comedy, action and romance.' },
  { icon: '🎨', title: 'Animations', desc: 'Beautiful African-produced animations that bring our culture to vivid life.' },
  { icon: '🌀', title: 'Cartoons', desc: 'Family-friendly cartoons for kids and adults from across Africa and beyond.' },
  { icon: '📤', title: 'Creator Studio', desc: 'Upload your own content, grow your audience, and monetize your work.' },
  { icon: '📱', title: 'Any Device', desc: 'Watch seamlessly on phone, tablet, laptop or smart TV — anywhere, anytime.' },
  { icon: '💎', title: 'Flexible Plans', desc: 'Start free. Upgrade to Basic or Premium for unlimited HD streaming.' },
]

const STATS = [
  { num: '10K+', label: 'Titles' },
  { num: '500K+', label: 'Viewers' },
  { num: '12+', label: 'Countries' },
  { num: 'FREE', label: 'To Start' },
]

export default function Landing() {
  return (
    <div style={{ minHeight: '100vh', background: '#120D1A', position: 'relative' }}>
      <AnimatedBg variant="default" />
      <div style={{ position: 'relative', zIndex: 2 }}>
        <Navbar transparent />

        {/* HERO */}
        <section style={{
          minHeight: '90vh', display: 'flex', alignItems: 'center',
          padding: '4rem 6vw', position: 'relative'
        }}>
          <div style={{ maxWidth: '650px', animation: 'fadeUp 0.7s ease both' }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.7rem',
              fontSize: '0.72rem', fontWeight: 900, letterSpacing: '2.5px',
              textTransform: 'uppercase', color: '#E8A832', marginBottom: '1.6rem'
            }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%',
                background: '#E8A832', boxShadow: '0 0 10px #E8A832',
                animation: 'blink 2s ease-in-out infinite', display: 'block' }}/>
              Africa's Premier Streaming Platform
            </div>

            <h1 style={{
              fontFamily: "'Dancing Script', cursive",
              fontSize: 'clamp(3.5rem, 8vw, 6rem)',
              lineHeight: 1.05, color: '#D4621A',
              textShadow: '0 0 80px rgba(212,98,26,0.3)',
              marginBottom: '0.5rem',
              animation: 'fadeUp 0.7s 0.1s ease both'
            }}>Bongotoons</h1>

            <h2 style={{
              fontWeight: 900,
              fontSize: 'clamp(1.8rem, 4vw, 3.2rem)',
              lineHeight: 1.1, marginBottom: '1.5rem',
              animation: 'fadeUp 0.7s 0.2s ease both'
            }}>
              Born in <span style={{
                background: 'linear-gradient(90deg, #E8A832, #8B5CF6)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}>Bongo.</span> Built for the World.
            </h2>

            <p style={{
              fontSize: '1.1rem', color: '#9B8FB5', lineHeight: 1.75,
              maxWidth: '500px', marginBottom: '2.8rem',
              animation: 'fadeUp 0.7s 0.3s ease both'
            }}>
              Stream <strong style={{ color: '#F5F0FF' }}>Bongo movies, cartoons & animations</strong> from East Africa
              and beyond — on demand, anytime, anywhere. Free to start.
            </p>

            <div style={{
              display: 'flex', gap: '1rem', flexWrap: 'wrap',
              animation: 'fadeUp 0.7s 0.4s ease both'
            }}>
              <Link to="/signup" className="btn btn-primary btn-lg" style={{ textDecoration: 'none' }}>
                ▶ Start Watching Free
              </Link>
              <Link to="/login" className="btn btn-secondary btn-lg" style={{ textDecoration: 'none' }}>
                Sign In
              </Link>
            </div>

            <p style={{
              color: '#5A4F72', fontSize: '0.8rem', marginTop: '1.2rem',
              animation: 'fadeUp 0.7s 0.5s ease both'
            }}>
              ✓ No credit card required · ✓ 3 free videos daily · ✓ Cancel anytime
            </p>
          </div>

          {/* Hero visual */}
          <div className="hide-mobile" style={{
            position: 'absolute', right: '6vw', top: '50%',
            transform: 'translateY(-50%)',
            animation: 'float 5s ease-in-out infinite'
          }}>
            <div style={{
              background: '#231B33', border: '1px solid rgba(139,92,246,0.3)',
              borderRadius: '16px', overflow: 'hidden', width: '340px',
              boxShadow: '0 30px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(232,168,50,0.1)'
            }}>
              <div style={{
                background: '#1C1528', padding: '0.6rem 1rem',
                display: 'flex', gap: '0.4rem', alignItems: 'center',
                borderBottom: '1px solid #2E2240'
              }}>
                {['#D4621A','#E8A832','#2E2240'].map(c => (
                  <div key={c} style={{ width: '9px', height: '9px', borderRadius: '50%', background: c }}/>
                ))}
              </div>
              <div style={{
                aspectRatio: '16/9', background: 'linear-gradient(135deg,#1a0a2e,#2d0f00,#0d0a1a)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                position: 'relative'
              }}>
                <div style={{
                  position: 'absolute', inset: 0,
                  background: 'radial-gradient(ellipse at 50% 60%, rgba(212,98,26,0.2) 0%, transparent 65%)'
                }}/>
                <div style={{
                  width: '56px', height: '56px', borderRadius: '50%',
                  background: 'linear-gradient(135deg, #D4621A, #E8A832)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 0 0 14px rgba(232,168,50,0.1), 0 0 40px rgba(212,98,26,0.5)',
                  animation: 'glow 2.5s ease-in-out infinite', position: 'relative', zIndex: 2
                }}>
                  <div style={{ borderLeft: '18px solid white', borderTop: '11px solid transparent',
                    borderBottom: '11px solid transparent', marginLeft: '3px' }}/>
                </div>
              </div>
              <div style={{ padding: '0.8rem 1rem' }}>
                <div style={{ fontSize: '0.65rem', fontWeight: 900, color: '#E8A832',
                  letterSpacing: '1.5px', textTransform: 'uppercase' }}>▶ Now Playing</div>
                <div style={{ fontWeight: 800, fontSize: '0.95rem', marginTop: '0.15rem' }}>
                  Simba wa Savanna — Ep. 7
                </div>
                <div style={{ marginTop: '0.5rem', height: '3px', background: '#2E2240',
                  borderRadius: '2px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: '42%',
                    background: 'linear-gradient(90deg, #D4621A, #E8A832)' }}/>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* STATS */}
        <div style={{
          display: 'flex', justifyContent: 'center', flexWrap: 'wrap',
          background: 'rgba(28,21,40,0.8)',
          borderTop: '1px solid #2E2240', borderBottom: '1px solid #2E2240'
        }}>
          {STATS.map((s, i) => (
            <div key={i} style={{
              flex: '1 1 120px', textAlign: 'center',
              padding: '2rem 1rem',
              borderRight: i < STATS.length - 1 ? '1px solid #2E2240' : 'none'
            }}>
              <div style={{
                fontWeight: 900, fontSize: '2.2rem',
                background: 'linear-gradient(135deg, #E8A832, #D4621A)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text'
              }}>{s.num}</div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase',
                letterSpacing: '1.2px', color: '#5A4F72', marginTop: '0.2rem' }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>

        {/* FEATURES */}
        <section style={{ padding: '7rem 6vw' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <div className="sec-eyebrow" style={{ justifyContent: 'center' }}>Why Bongotoons</div>
            <h2 className="sec-title">Everything You Need in One Place</h2>
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '1.2rem'
          }}>
            {FEATURES.map((f, i) => (
              <div key={i} style={{
                background: '#231B33', border: '1px solid #2E2240',
                borderRadius: '14px', padding: '2rem 1.8rem',
                transition: 'all 0.25s',
                animation: `fadeUp 0.6s ${i * 0.08}s ease both`
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'rgba(139,92,246,0.4)'
                e.currentTarget.style.transform = 'translateY(-4px)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = '#2E2240'
                e.currentTarget.style.transform = 'translateY(0)'
              }}>
                <div style={{ fontSize: '2.4rem', marginBottom: '1rem' }}>{f.icon}</div>
                <div style={{ fontWeight: 900, fontSize: '1.1rem', marginBottom: '0.5rem' }}>{f.title}</div>
                <div style={{ color: '#9B8FB5', fontSize: '0.88rem', lineHeight: 1.65 }}>{f.desc}</div>
              </div>
            ))}
          </div>
        </section>

        {/* PLANS TEASER */}
        <section style={{
          padding: '6rem 6vw',
          background: 'rgba(28,21,40,0.6)',
          borderTop: '1px solid #2E2240', borderBottom: '1px solid #2E2240',
          textAlign: 'center'
        }}>
          <div className="sec-eyebrow" style={{ justifyContent: 'center' }}>Pricing</div>
          <h2 className="sec-title" style={{ marginBottom: '0.8rem' }}>Plans for Every Viewer</h2>
          <p style={{ color: '#9B8FB5', maxWidth: '480px', margin: '0 auto 2.5rem', lineHeight: 1.7 }}>
            Start free with 3 videos a day. Upgrade to unlock everything.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '2rem' }}>
            {[
              { name: 'Free', price: 'KES 0', color: '#5A4F72', features: '3 videos/day · SD Quality' },
              { name: 'Basic', price: 'KES 299/mo', color: '#D4621A', features: 'Unlimited · HD Quality · Upload 5/mo' },
              { name: 'Premium', price: 'KES 599/mo', color: '#E8A832', features: 'Unlimited · 4K · Unlimited uploads' },
            ].map(p => (
              <div key={p.name} style={{
                background: '#231B33', border: `1px solid ${p.color}44`,
                borderRadius: '14px', padding: '1.5rem 2rem', minWidth: '200px',
                borderTop: `3px solid ${p.color}`
              }}>
                <div style={{ fontWeight: 900, fontSize: '1.2rem', marginBottom: '0.3rem' }}>{p.name}</div>
                <div style={{ color: p.color, fontWeight: 800, fontSize: '1.1rem', marginBottom: '0.5rem' }}>{p.price}</div>
                <div style={{ color: '#9B8FB5', fontSize: '0.8rem' }}>{p.features}</div>
              </div>
            ))}
          </div>
          <Link to="/signup" className="btn btn-primary btn-lg" style={{ textDecoration: 'none' }}>
            Get Started Free →
          </Link>
        </section>

        {/* CTA */}
        <section style={{ padding: '8rem 6vw', textAlign: 'center', position: 'relative' }}>
          <div style={{
            position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
            width: '600px', height: '400px',
            background: 'radial-gradient(ellipse, rgba(139,92,246,0.12) 0%, transparent 65%)',
            pointerEvents: 'none'
          }}/>
          <h2 style={{
            fontWeight: 900,
            fontSize: 'clamp(2.4rem, 5vw, 4rem)',
            marginBottom: '1rem'
          }}>
            Ready to <span className="grad-text">Stream Africa's Best?</span>
          </h2>
          <p style={{ color: '#9B8FB5', fontSize: '1.05rem', maxWidth: '440px',
            margin: '0 auto 2.5rem', lineHeight: 1.75 }}>
            Join thousands of viewers already streaming the best of East African entertainment.
          </p>
          <Link to="/signup" className="btn btn-primary btn-lg" style={{ textDecoration: 'none', position: 'relative', zIndex: 2 }}>
            ▶ Join Bongotoons Free — No Card Needed
          </Link>
        </section>

        <Footer />
      </div>
    </div>
  )
}
