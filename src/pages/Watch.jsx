import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import VideoCard from '../components/VideoCard'
import AnimatedBg from '../components/AnimatedBg'
import { videoService, commentService, DEMO_VIDEOS } from '../lib/appwrite'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

function formatDuration(s) {
  const h = Math.floor(s/3600), m = Math.floor((s%3600)/60), sec = Math.floor(s%60)
  return h > 0 ? `${h}:${m.toString().padStart(2,'0')}:${sec.toString().padStart(2,'0')}`
               : `${m}:${sec.toString().padStart(2,'0')}`
}

export default function Watch() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, profile, canWatch, incrementWatchCount, isLoggedIn } = useAuth()
  const [video, setVideo] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [liked, setLiked] = useState(false)
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [showPaywall, setShowPaywall] = useState(false)
  const videoRef = useRef(null)

  // Fetch video
  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        // Try Appwrite first
        const v = await videoService.getVideo(id)
        setVideo(v)
      } catch {
        // Fall back to demo
        const demo = DEMO_VIDEOS.find(v => v.$id === id)
        if (demo) setVideo(demo)
        else navigate('/dashboard')
      } finally {
        setLoading(false)
      }
    }
    load()
    // Load related
    const rel = DEMO_VIDEOS.filter(v => v.$id !== id).slice(0, 6)
    setRelated(rel)
    // Load comments
    loadComments()
    window.scrollTo(0, 0)
  }, [id])

  // Check paywall & increment views
  useEffect(() => {
    if (!video) return
    if (video.is_premium && profile?.subscription_tier === 'free') {
      setShowPaywall(true)
      return
    }
    if (!canWatch()) {
      setShowPaywall(true)
      return
    }
    incrementWatchCount()
    // Increment views in background
    if (video.views !== undefined) {
      videoService.incrementViews(id, video.views).catch(() => {})
    }
  }, [video])

  const loadComments = async () => {
    try {
      const res = await commentService.getComments(id)
      setComments(res.documents || [])
    } catch {
      setComments([
        { $id: 'c1', username: 'AfricaFan', content: 'This is amazing! African storytelling at its best 🔥', created_at: new Date().toISOString() },
        { $id: 'c2', username: 'ToonLover', content: 'Been waiting for a platform like this! More Bongo movies please!', created_at: new Date(Date.now()-3600000).toISOString() },
      ])
    }
  }

  const handleLike = async () => {
    if (!isLoggedIn) { toast.error('Sign in to like videos'); return }
    try {
      await videoService.toggleLike(id, video.likes || 0, liked)
      setVideo(v => ({ ...v, likes: liked ? v.likes - 1 : v.likes + 1 }))
      setLiked(!liked)
      toast.success(liked ? 'Removed like' : 'Liked! ❤️')
    } catch {
      setLiked(!liked)
      setVideo(v => ({ ...v, likes: liked ? (v.likes||0) - 1 : (v.likes||0) + 1 }))
    }
  }

  const handleComment = async (e) => {
    e.preventDefault()
    if (!isLoggedIn) { toast.error('Sign in to comment'); return }
    if (!newComment.trim()) return
    setSubmitting(true)
    try {
      const c = await commentService.addComment(id, user.$id, user.name, newComment.trim())
      setComments(prev => [c, ...prev])
    } catch {
      setComments(prev => [{
        $id: Date.now().toString(), username: user?.name || 'You',
        content: newComment.trim(), created_at: new Date().toISOString()
      }, ...prev])
    } finally {
      setNewComment('')
      setSubmitting(false)
    }
  }

  const videoUrl = video?.demo_url || (video?.video_file_id ? videoService.getVideoUrl(video.video_file_id) : null)

  if (loading) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#120D1A' }}>
      <div style={{ width:'40px', height:'40px', border:'3px solid #2E2240',
        borderTopColor:'#E8A832', borderRadius:'50%', animation:'spin 0.8s linear infinite' }}/>
    </div>
  )

  if (!video) return null

  return (
    <div style={{ minHeight: '100vh', background: '#120D1A', position: 'relative' }}>
      <AnimatedBg variant="watch" />
      <div style={{ position: 'relative', zIndex: 2 }}>
        <Navbar />

        {/* Paywall Modal */}
        {showPaywall && (
          <div className="modal-overlay" onClick={() => navigate('/dashboard')}>
            <div className="modal-box" onClick={e => e.stopPropagation()}
              style={{ textAlign: 'center', maxWidth: '420px' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔒</div>
              <h2 style={{ fontWeight: 900, marginBottom: '0.5rem' }}>
                {video.is_premium ? 'Premium Content' : 'Daily Limit Reached'}
              </h2>
              <p style={{ color: '#9B8FB5', marginBottom: '1.5rem', lineHeight: 1.6 }}>
                {video.is_premium
                  ? 'This content requires a Basic or Premium subscription.'
                  : "You've watched 3 videos today on the free plan. Upgrade to watch more!"}
              </p>
              <Link to="/subscription" className="btn btn-primary" style={{ textDecoration: 'none', display: 'inline-flex', marginBottom: '0.8rem' }}>
                💎 Upgrade Now — from KES 299/mo
              </Link>
              <br/>
              <button onClick={() => navigate('/dashboard')} style={{
                background: 'none', border: 'none', color: '#9B8FB5',
                cursor: 'pointer', fontSize: '0.88rem', marginTop: '0.5rem'
              }}>← Back to Browse</button>
            </div>
          </div>
        )}

        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '1.5rem 4vw', display: 'grid',
          gridTemplateColumns: '1fr minmax(280px, 340px)', gap: '2rem' }}
          className="watch-grid"
        >
          {/* Main */}
          <div>
            {/* Video Player */}
            <div style={{
              background: '#000', borderRadius: '14px', overflow: 'hidden',
              boxShadow: '0 24px 60px rgba(0,0,0,0.7)',
              border: '1px solid #2E2240'
            }}>
              {videoUrl && !showPaywall ? (
                <video
                  ref={videoRef}
                  src={videoUrl}
                  controls
                  controlsList="nodownload"
                  style={{ width: '100%', display: 'block', maxHeight: '70vh' }}
                  poster={video.demo_thumb || undefined}
                  onError={() => toast.error('Video unavailable — check Appwrite config')}
                />
              ) : (
                <div style={{
                  aspectRatio: '16/9', background: 'linear-gradient(135deg, #1a0a2e, #2d0f00)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  position: 'relative'
                }}>
                  {video.demo_thumb && (
                    <img src={video.demo_thumb} alt="" style={{
                      position: 'absolute', inset: 0, width: '100%', height: '100%',
                      objectFit: 'cover', opacity: 0.3
                    }}/>
                  )}
                  <div style={{ textAlign: 'center', position: 'relative', zIndex: 2 }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔒</div>
                    <Link to="/subscription" className="btn btn-primary" style={{ textDecoration: 'none' }}>
                      Unlock Content
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Video Info */}
            <div style={{ marginTop: '1.2rem', animation: 'fadeUp 0.5s ease' }}>
              <h1 style={{ fontWeight: 900, fontSize: 'clamp(1.2rem, 2.5vw, 1.8rem)',
                lineHeight: 1.2, marginBottom: '0.8rem' }}>
                {video.title}
              </h1>

              {/* Meta row */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                flexWrap: 'wrap', gap: '0.8rem', paddingBottom: '1rem',
                borderBottom: '1px solid #2E2240', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  <span style={{ color: '#9B8FB5', fontSize: '0.88rem' }}>
                    👁 {video.views?.toLocaleString() || 0} views
                  </span>
                  <span style={{ color: '#9B8FB5', fontSize: '0.88rem' }}>
                    📅 {new Date(video.created_at).toLocaleDateString('en-GB', {day:'numeric',month:'short',year:'numeric'})}
                  </span>
                  {video.duration && (
                    <span style={{ color: '#9B8FB5', fontSize: '0.88rem' }}>
                      ⏱ {formatDuration(video.duration)}
                    </span>
                  )}
                  {video.genre && <span className="badge badge-purple">{video.genre}</span>}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={handleLike} style={{
                    display: 'flex', alignItems: 'center', gap: '0.4rem',
                    padding: '0.5rem 1rem', borderRadius: '50px',
                    background: liked ? 'rgba(212,98,26,0.2)' : 'rgba(255,255,255,0.06)',
                    border: liked ? '1px solid rgba(212,98,26,0.4)' : '1px solid #2E2240',
                    color: liked ? '#D4621A' : '#9B8FB5',
                    cursor: 'pointer', fontWeight: 800, fontSize: '0.85rem',
                    transition: 'all 0.2s'
                  }}>
                    ❤️ {video.likes || 0}
                  </button>
                  <button onClick={() => {
                    navigator.clipboard.writeText(window.location.href)
                    toast.success('Link copied!')
                  }} style={{
                    padding: '0.5rem 1rem', borderRadius: '50px',
                    background: 'rgba(255,255,255,0.06)', border: '1px solid #2E2240',
                    color: '#9B8FB5', cursor: 'pointer', fontWeight: 800, fontSize: '0.85rem'
                  }}>🔗 Share</button>
                </div>
              </div>

              {/* Description */}
              {video.description && (
                <div style={{
                  background: '#231B33', borderRadius: '12px', padding: '1.2rem',
                  marginBottom: '1.5rem'
                }}>
                  <div style={{ fontWeight: 800, marginBottom: '0.5rem', fontSize: '0.88rem' }}>
                    {video.uploader_name || 'Bongotoons Creator'}
                  </div>
                  <p style={{ color: '#9B8FB5', fontSize: '0.9rem', lineHeight: 1.65 }}>
                    {video.description}
                  </p>
                </div>
              )}

              {/* Comments */}
              <div>
                <h3 style={{ fontWeight: 900, fontSize: '1.1rem', marginBottom: '1.2rem' }}>
                  💬 Comments ({comments.length})
                </h3>

                {isLoggedIn ? (
                  <form onSubmit={handleComment} style={{ display: 'flex', gap: '0.8rem', marginBottom: '1.5rem' }}>
                    <div style={{
                      width: '36px', height: '36px', borderRadius: '50%', flexShrink: 0,
                      background: 'linear-gradient(135deg, #D4621A, #E8A832)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontWeight: 900, fontSize: '0.85rem', color: 'white'
                    }}>{user?.name?.[0]?.toUpperCase()}</div>
                    <div style={{ flex: 1, display: 'flex', gap: '0.5rem' }}>
                      <input
                        className="form-input"
                        style={{ flex: 1 }}
                        placeholder="Add a comment..."
                        value={newComment}
                        onChange={e => setNewComment(e.target.value)}
                      />
                      <button type="submit" className="btn btn-primary btn-sm"
                        disabled={!newComment.trim() || submitting}>
                        {submitting ? '...' : 'Post'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <Link to="/login" style={{
                    display: 'block', textAlign: 'center', padding: '0.9rem',
                    background: 'rgba(255,255,255,0.04)', borderRadius: '10px',
                    border: '1px solid #2E2240', color: '#9B8FB5', fontSize: '0.88rem',
                    marginBottom: '1.5rem', textDecoration: 'none'
                  }}>
                    Sign in to comment
                  </Link>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {comments.map(c => (
                    <div key={c.$id} style={{ display: 'flex', gap: '0.8rem' }}>
                      <div style={{
                        width: '34px', height: '34px', borderRadius: '50%', flexShrink: 0,
                        background: 'linear-gradient(135deg, #8B5CF6, #D4621A)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 900, fontSize: '0.78rem', color: 'white'
                      }}>{c.username?.[0]?.toUpperCase()}</div>
                      <div>
                        <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'baseline', marginBottom: '0.2rem' }}>
                          <span style={{ fontWeight: 800, fontSize: '0.85rem' }}>{c.username}</span>
                          <span style={{ color: '#5A4F72', fontSize: '0.72rem' }}>
                            {new Date(c.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <p style={{ color: '#9B8FB5', fontSize: '0.88rem', lineHeight: 1.55 }}>{c.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar — Related */}
          <div>
            <div style={{ fontWeight: 900, fontSize: '0.9rem', marginBottom: '1rem',
              display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              📺 Up Next
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
              {related.map(v => (
                <VideoCard key={v.$id} video={v} compact />
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 860px) {
          .watch-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}
