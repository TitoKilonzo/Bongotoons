import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { videoService } from '../lib/appwrite'

function formatDuration(seconds) {
  if (!seconds) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

function formatViews(n) {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M'
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K'
  return n?.toString() || '0'
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const days = Math.floor(diff / 86400000)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 30) return `${days} days ago`
  if (days < 365) return `${Math.floor(days/30)} months ago`
  return `${Math.floor(days/365)} years ago`
}

export default function VideoCard({ video, compact = false }) {
  const navigate = useNavigate()
  const [hovered, setHovered] = useState(false)
  const [imgError, setImgError] = useState(false)

  const thumbUrl = video.demo_thumb ||
    (video.thumbnail_id ? videoService.getThumbnailUrl(video.thumbnail_id) : null)

  const genreColors = {
    'Bongo Movies': '#D4621A', 'Animation': '#8B5CF6',
    'Cartoons': '#E8A832', 'Documentary': '#10B981'
  }

  if (compact) {
    return (
      <div
        onClick={() => navigate(`/watch/${video.$id}`)}
        style={{
          display: 'flex', gap: '0.8rem', cursor: 'pointer',
          padding: '0.6rem', borderRadius: '10px',
          transition: 'background 0.2s',
          background: hovered ? 'rgba(255,255,255,0.04)' : 'transparent'
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div style={{
          width: '120px', flexShrink: 0, aspectRatio: '16/9',
          borderRadius: '8px', overflow: 'hidden',
          background: 'linear-gradient(135deg, #2d0a00, #1a0025)'
        }}>
          {thumbUrl && !imgError
            ? <img src={thumbUrl} alt={video.title} onError={() => setImgError(true)}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}/>
            : <div style={{ width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.5rem' }}>🎬</div>
          }
        </div>
        <div style={{ flex: 1, overflow: 'hidden' }}>
          <div style={{ fontWeight: 800, fontSize: '0.85rem', lineHeight: 1.3,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {video.title}
          </div>
          <div style={{ color: '#9B8FB5', fontSize: '0.75rem', marginTop: '0.2rem' }}>
            {formatViews(video.views)} views
          </div>
          {video.is_premium && (
            <span className="badge badge-gold" style={{ marginTop: '0.3rem', fontSize: '0.6rem' }}>
              PREMIUM
            </span>
          )}
        </div>
      </div>
    )
  }

  return (
    <div
      onClick={() => navigate(`/watch/${video.$id}`)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        cursor: 'pointer', borderRadius: '12px', overflow: 'hidden',
        background: 'var(--card)', border: `1px solid ${hovered ? 'rgba(139,92,246,0.4)' : 'var(--border)'}`,
        transition: 'all 0.25s', transform: hovered ? 'translateY(-4px)' : 'translateY(0)',
        boxShadow: hovered ? '0 16px 40px rgba(0,0,0,0.5)' : 'none',
        flexShrink: 0
      }}
    >
      {/* Thumbnail */}
      <div style={{
        aspectRatio: '16/9', position: 'relative', overflow: 'hidden',
        background: 'linear-gradient(135deg, #2d0a00 0%, #1a0025 50%, #001a10 100%)'
      }}>
        {thumbUrl && !imgError
          ? <img src={thumbUrl} alt={video.title} onError={() => setImgError(true)}
              style={{ width: '100%', height: '100%', objectFit: 'cover',
                transition: 'transform 0.3s',
                transform: hovered ? 'scale(1.05)' : 'scale(1)' }}/>
          : <div style={{ width:'100%', height:'100%', display:'flex', alignItems:'center',
              justifyContent:'center', fontSize:'3rem', opacity: 0.4 }}>🎬</div>
        }

        {/* Overlay gradient */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 50%)',
          opacity: hovered ? 1 : 0.4, transition: 'opacity 0.3s'
        }}/>

        {/* Duration badge */}
        {video.duration && (
          <div style={{
            position: 'absolute', bottom: '0.5rem', right: '0.5rem',
            background: 'rgba(0,0,0,0.85)', color: 'white',
            fontSize: '0.7rem', fontWeight: 800, padding: '0.15rem 0.45rem',
            borderRadius: '4px'
          }}>{formatDuration(video.duration)}</div>
        )}

        {/* Premium badge */}
        {video.is_premium && (
          <div style={{
            position: 'absolute', top: '0.5rem', left: '0.5rem',
            background: 'linear-gradient(135deg, #D4621A, #E8A832)',
            color: 'white', fontSize: '0.62rem', fontWeight: 900,
            padding: '0.18rem 0.5rem', borderRadius: '50px',
            letterSpacing: '0.8px', textTransform: 'uppercase'
          }}>PREMIUM</div>
        )}

        {/* Play icon on hover */}
        {hovered && (
          <div style={{
            position: 'absolute', inset: 0, display: 'flex',
            alignItems: 'center', justifyContent: 'center'
          }}>
            <div style={{
              width: '48px', height: '48px', borderRadius: '50%',
              background: 'linear-gradient(135deg, #D4621A, #E8A832)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 30px rgba(212,98,26,0.6)',
              animation: 'fadeIn 0.2s ease'
            }}>
              <div style={{
                borderLeft: '16px solid white',
                borderTop: '10px solid transparent',
                borderBottom: '10px solid transparent',
                marginLeft: '3px'
              }}/>
            </div>
          </div>
        )}
      </div>

      {/* Info */}
      <div style={{ padding: '0.9rem' }}>
        <div style={{
          fontWeight: 800, fontSize: '0.9rem', lineHeight: 1.3,
          marginBottom: '0.4rem',
          overflow: 'hidden', textOverflow: 'ellipsis',
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical'
        }}>{video.title}</div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ color: '#9B8FB5', fontSize: '0.75rem' }}>
            {formatViews(video.views)} views · {timeAgo(video.created_at)}
          </div>
          {video.genre && (
            <span style={{
              fontSize: '0.65rem', fontWeight: 900, letterSpacing: '0.5px',
              color: genreColors[video.genre] || '#9B8FB5',
              textTransform: 'uppercase'
            }}>{video.genre}</span>
          )}
        </div>
      </div>
    </div>
  )
}
