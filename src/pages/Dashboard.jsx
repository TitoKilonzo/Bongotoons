import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import VideoCard from '../components/VideoCard'
import AnimatedBg from '../components/AnimatedBg'
import { Footer } from '../components/ProtectedRoute'
import { videoService, DEMO_VIDEOS } from '../lib/appwrite'
import { useAuth } from '../context/AuthContext'

const GENRES = ['All', 'Bongo Movies', 'Animation', 'Cartoons']

function useDemoOrReal() {
  const [videos, setVideos] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchVideos = async (genre = null) => {
    setLoading(true)
    try {
      const res = await videoService.getVideos(genre === 'All' ? null : genre)
      if (res.documents?.length > 0) {
        setVideos(res.documents)
      } else {
        // Fall back to demo
        const filtered = genre && genre !== 'All'
          ? DEMO_VIDEOS.filter(v => v.genre === genre)
          : DEMO_VIDEOS
        setVideos(filtered)
      }
    } catch {
      const filtered = genre && genre !== 'All'
        ? DEMO_VIDEOS.filter(v => v.genre === genre)
        : DEMO_VIDEOS
      setVideos(filtered)
    } finally {
      setLoading(false)
    }
  }

  return { videos, loading, fetchVideos }
}

export default function Dashboard() {
  const { profile } = useAuth()
  const [searchParams] = useSearchParams()
  const genre = searchParams.get('genre') || 'All'
  const search = searchParams.get('search') || ''
  const [activeGenre, setActiveGenre] = useState(genre)
  const { videos, loading, fetchVideos } = useDemoOrReal()
  const [featured, setFeatured] = useState(null)

  useEffect(() => {
    fetchVideos(activeGenre)
  }, [activeGenre])

  useEffect(() => {
    if (genre) setActiveGenre(genre)
  }, [genre])

  useEffect(() => {
    if (videos.length > 0) {
      setFeatured(videos[0])
    }
  }, [videos])

  // Filter by search if present
  const displayVideos = search
    ? videos.filter(v => v.title.toLowerCase().includes(search.toLowerCase()))
    : videos

  const freeWatchesLeft = profile?.subscription_tier === 'free'
    ? Math.max(0, 3 - (profile?.watch_count || 0))
    : null

  return (
    <div style={{ minHeight: '100vh', background: '#120D1A', position: 'relative' }}>
      <AnimatedBg variant="default" />
      <div style={{ position: 'relative', zIndex: 2 }}>
        <Navbar />

        {/* Free limit warning */}
        {freeWatchesLeft !== null && freeWatchesLeft <= 1 && (
          <div style={{
            background: 'linear-gradient(90deg, rgba(212,98,26,0.15), rgba(232,168,50,0.15))',
            borderBottom: '1px solid rgba(212,98,26,0.3)',
            padding: '0.7rem 4vw',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            flexWrap: 'wrap', gap: '0.5rem'
          }}>
            <div style={{ fontSize: '0.88rem', color: '#E8A832', fontWeight: 700 }}>
              ⚡ {freeWatchesLeft === 0
                ? "You've used all free videos today."
                : `${freeWatchesLeft} free video${freeWatchesLeft > 1 ? 's' : ''} remaining today.`}
            </div>
            <a href="/subscription" style={{
              background: 'linear-gradient(135deg, #D4621A, #E8A832)',
              color: 'white', padding: '0.3rem 1rem', borderRadius: '50px',
              fontWeight: 800, fontSize: '0.8rem', textDecoration: 'none'
            }}>Upgrade Now</a>
          </div>
        )}

        {/* Featured Hero */}
        {featured && !search && (
          <div style={{
            position: 'relative', height: 'min(55vw, 480px)',
            overflow: 'hidden', marginBottom: '2rem'
          }}>
            {/* Background */}
            <div style={{
              position: 'absolute', inset: 0,
              background: featured.demo_thumb
                ? `url(${featured.demo_thumb}) center/cover`
                : 'linear-gradient(135deg, #2d0a00, #1a0025)',
              filter: 'brightness(0.35)'
            }}/>
            <div style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(to right, rgba(18,13,26,0.95) 0%, rgba(18,13,26,0.3) 60%, transparent 100%)'
            }}/>
            {/* Content */}
            <div style={{
              position: 'absolute', bottom: '2rem', left: '6vw',
              maxWidth: '500px', animation: 'fadeUp 0.6s ease'
            }}>
              <span className="badge badge-orange" style={{ marginBottom: '1rem', display: 'inline-flex' }}>
                🔥 Featured
              </span>
              {featured.is_premium && (
                <span className="badge badge-gold" style={{ marginBottom: '1rem', marginLeft: '0.5rem', display: 'inline-flex' }}>
                  PREMIUM
                </span>
              )}
              <h2 style={{ fontWeight: 900, fontSize: 'clamp(1.6rem, 3vw, 2.6rem)',
                lineHeight: 1.1, marginBottom: '0.8rem' }}>{featured.title}</h2>
              <p style={{ color: '#9B8FB5', fontSize: '0.9rem', lineHeight: 1.6,
                marginBottom: '1.2rem', maxWidth: '380px' }}>
                {featured.description}
              </p>
              <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
                <a href={`/watch/${featured.$id}`} className="btn btn-primary">
                  ▶ Watch Now
                </a>
                <span style={{ color: '#9B8FB5', fontSize: '0.8rem',
                  display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  👁 {featured.views?.toLocaleString()} views
                </span>
              </div>
            </div>
          </div>
        )}

        <div style={{ padding: '0 4vw 4rem' }}>
          {/* Search result header */}
          {search && (
            <div style={{ marginBottom: '1.5rem', animation: 'fadeUp 0.4s ease' }}>
              <div className="sec-eyebrow">Search Results</div>
              <h2 style={{ fontWeight: 900, fontSize: '1.4rem' }}>
                "{search}" — {displayVideos.length} result{displayVideos.length !== 1 ? 's' : ''}
              </h2>
            </div>
          )}

          {/* Genre Tabs */}
          {!search && (
            <div style={{
              display: 'flex', gap: '0.5rem', overflowX: 'auto',
              paddingBottom: '0.5rem', marginBottom: '2rem',
              scrollbarWidth: 'none'
            }}>
              {GENRES.map(g => (
                <button key={g}
                  onClick={() => setActiveGenre(g)}
                  style={{
                    padding: '0.5rem 1.2rem', borderRadius: '50px',
                    fontWeight: 800, fontSize: '0.85rem', whiteSpace: 'nowrap',
                    cursor: 'pointer', transition: 'all 0.2s', border: 'none',
                    background: activeGenre === g
                      ? 'linear-gradient(135deg, #D4621A, #E8A832)'
                      : 'rgba(255,255,255,0.06)',
                    color: activeGenre === g ? 'white' : '#9B8FB5',
                    boxShadow: activeGenre === g ? '0 4px 16px rgba(212,98,26,0.3)' : 'none'
                  }}
                >{g}</button>
              ))}
            </div>
          )}

          {/* Video Grid */}
          {loading ? (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
              gap: '1.2rem'
            }}>
              {[...Array(6)].map((_, i) => (
                <div key={i}>
                  <div className="skeleton" style={{ aspectRatio: '16/9', borderRadius: '12px 12px 0 0' }}/>
                  <div style={{ background: '#231B33', padding: '0.9rem', borderRadius: '0 0 12px 12px' }}>
                    <div className="skeleton" style={{ height: '1rem', marginBottom: '0.5rem', width: '80%' }}/>
                    <div className="skeleton" style={{ height: '0.75rem', width: '50%' }}/>
                  </div>
                </div>
              ))}
            </div>
          ) : displayVideos.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '5rem 1rem', color: '#9B8FB5' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎬</div>
              <div style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: '0.5rem' }}>
                {search ? 'No videos found' : 'No videos yet'}
              </div>
              <p style={{ fontSize: '0.9rem' }}>
                {search ? `No results for "${search}"` : 'Be the first to upload content!'}
              </p>
            </div>
          ) : (
            <>
              {/* All videos */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                gap: '1.2rem'
              }}>
                {displayVideos.map((video, i) => (
                  <div key={video.$id} style={{ animation: `fadeUp 0.5s ${i * 0.05}s ease both` }}>
                    <VideoCard video={video} />
                  </div>
                ))}
              </div>

              {/* Genre sections when "All" */}
              {activeGenre === 'All' && !search && (
                <>
                  {['Bongo Movies', 'Animation', 'Cartoons'].map(g => {
                    const gVideos = DEMO_VIDEOS.filter(v => v.genre === g)
                    if (gVideos.length === 0) return null
                    return (
                      <div key={g} style={{ marginTop: '3rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between',
                          alignItems: 'center', marginBottom: '1.2rem' }}>
                          <div>
                            <div className="sec-eyebrow">{g}</div>
                            <h3 style={{ fontWeight: 900, fontSize: '1.3rem' }}>
                              Top {g}
                            </h3>
                          </div>
                          <button onClick={() => setActiveGenre(g)} style={{
                            background: 'none', border: 'none', color: '#E8A832',
                            fontWeight: 800, fontSize: '0.82rem', cursor: 'pointer'
                          }}>See All →</button>
                        </div>
                        <div className="scroll-row">
                          {gVideos.map(video => (
                            <div key={video.$id} style={{ minWidth: '240px', maxWidth: '280px', flex: '0 0 auto' }}>
                              <VideoCard video={video} />
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </>
              )}
            </>
          )}
        </div>

        <Footer />
      </div>
    </div>
  )
}
