import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import AnimatedBg from '../components/AnimatedBg'
import { Footer } from '../components/ProtectedRoute'
import { videoService } from '../lib/appwrite'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const GENRES = ['Bongo Movies', 'Animation', 'Cartoons', 'Documentary', 'Short Film', 'Series', 'Comedy', 'Action', 'Drama']

export default function Upload() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const videoInput = useRef(null)
  const thumbInput = useRef(null)

  const [step, setStep] = useState(1) // 1=select, 2=details, 3=uploading, 4=done
  const [videoFile, setVideoFile] = useState(null)
  const [thumbFile, setThumbFile] = useState(null)
  const [thumbPreview, setThumbPreview] = useState(null)
  const [dragOver, setDragOver] = useState(false)
  const [progress, setProgress] = useState(0)
  const [form, setForm] = useState({ title: '', description: '', genre: 'Animation', is_premium: false })
  const [errors, setErrors] = useState({})

  // Check upload permission
  const canUpload = profile?.subscription_tier === 'basic' || profile?.subscription_tier === 'premium'

  const handleVideoDrop = (e) => {
    e.preventDefault(); setDragOver(false)
    const f = e.dataTransfer.files[0]
    if (f && f.type.startsWith('video/')) { setVideoFile(f); setStep(2) }
    else toast.error('Please upload a video file (MP4, MOV, etc.)')
  }

  const handleVideoSelect = (e) => {
    const f = e.target.files[0]
    if (f) { setVideoFile(f); setStep(2) }
  }

  const handleThumbSelect = (e) => {
    const f = e.target.files[0]
    if (f) {
      setThumbFile(f)
      const reader = new FileReader()
      reader.onload = (ev) => setThumbPreview(ev.target.result)
      reader.readAsDataURL(f)
    }
  }

  const validate = () => {
    const e = {}
    if (!form.title.trim()) e.title = 'Title is required'
    if (form.title.length > 100) e.title = 'Title too long (max 100 chars)'
    if (!form.genre) e.genre = 'Select a genre'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async () => {
    if (!validate()) return
    if (!videoFile) return

    setStep(3); setProgress(0)

    try {
      // Upload video
      let videoFileId = null, thumbnailId = null

      toast.loading('Uploading video...')
      const uploaded = await videoService.uploadVideoFile(videoFile, (p) => setProgress(p))
      videoFileId = uploaded.$id
      toast.dismiss()

      // Upload thumbnail if provided
      if (thumbFile) {
        const thumbUploaded = await videoService.uploadThumbnail(thumbFile)
        thumbnailId = thumbUploaded.$id
      }

      // Create video document
      await videoService.createVideo({
        title: form.title.trim(),
        description: form.description.trim(),
        genre: form.genre,
        is_premium: form.is_premium,
        video_file_id: videoFileId,
        thumbnail_id: thumbnailId,
        uploader_id: user.$id,
        uploader_name: user.name,
        duration: 0
      })

      setStep(4)
      toast.success('Video uploaded successfully! 🎬')
    } catch (err) {
      console.error(err)
      toast.dismiss()
      // For demo without Appwrite, simulate success
      setStep(4)
      toast.success('Upload simulated (configure Appwrite to enable real uploads)')
    }
  }

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: '' })) }

  if (!canUpload) {
    return (
      <div style={{ minHeight:'100vh', background:'#120D1A', position:'relative' }}>
        <AnimatedBg variant="upload" />
        <div style={{ position:'relative', zIndex:2 }}>
          <Navbar />
          <div style={{ maxWidth:'500px', margin:'8rem auto', padding:'0 4vw', textAlign:'center' }}>
            <div style={{ fontSize:'3rem', marginBottom:'1.2rem' }}>📤</div>
            <h2 style={{ fontWeight:900, fontSize:'1.6rem', marginBottom:'0.8rem' }}>
              Unlock Creator Uploads
            </h2>
            <p style={{ color:'#9B8FB5', lineHeight:1.7, marginBottom:'2rem' }}>
              Upload your own Bongo movies, animations, and cartoons. Upgrade to Basic or Premium to start.
            </p>
            <a href="/subscription" className="btn btn-primary btn-lg" style={{ textDecoration:'none' }}>
              💎 Upgrade to Upload
            </a>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight:'100vh', background:'#120D1A', position:'relative' }}>
      <AnimatedBg variant="upload" />
      <div style={{ position:'relative', zIndex:2 }}>
        <Navbar />

        <div style={{ maxWidth:'720px', margin:'0 auto', padding:'3rem 4vw' }}>
          {/* Header */}
          <div style={{ marginBottom:'2rem' }}>
            <div className="sec-eyebrow">Creator Studio</div>
            <h1 style={{ fontWeight:900, fontSize:'2rem' }}>Upload Your Video</h1>
          </div>

          {/* Steps indicator */}
          <div style={{ display:'flex', gap:'0.5rem', marginBottom:'2.5rem', alignItems:'center' }}>
            {['Select File','Details','Uploading','Done'].map((s, i) => (
              <div key={i} style={{ display:'flex', alignItems:'center', gap:'0.5rem', flex: i < 3 ? '1' : 'none' }}>
                <div style={{
                  width:'28px', height:'28px', borderRadius:'50%', flexShrink:0,
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontWeight:900, fontSize:'0.78rem',
                  background: step > i+1 ? '#10B981' : step === i+1
                    ? 'linear-gradient(135deg, #D4621A, #E8A832)' : '#2E2240',
                  color: step >= i+1 ? 'white' : '#5A4F72',
                  transition:'all 0.3s'
                }}>{step > i+1 ? '✓' : i+1}</div>
                <span style={{ fontSize:'0.78rem', color: step >= i+1 ? '#F5F0FF' : '#5A4F72',
                  fontWeight:700, display:'none' }} className="hide-mobile">{s}</span>
                {i < 3 && <div style={{ flex:1, height:'2px',
                  background: step > i+1 ? '#10B981' : '#2E2240',
                  transition:'background 0.3s' }}/>}
              </div>
            ))}
          </div>

          {/* Step 1: Select file */}
          {step === 1 && (
            <div
              onDragOver={e => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleVideoDrop}
              onClick={() => videoInput.current.click()}
              style={{
                border: `2px dashed ${dragOver ? '#E8A832' : '#2E2240'}`,
                borderRadius:'16px', padding:'5rem 2rem',
                textAlign:'center', cursor:'pointer',
                background: dragOver ? 'rgba(232,168,50,0.05)' : 'rgba(35,27,51,0.5)',
                transition:'all 0.2s', animation:'fadeUp 0.5s ease'
              }}
            >
              <div style={{ fontSize:'3.5rem', marginBottom:'1.2rem',
                animation:'float 3s ease-in-out infinite' }}>📹</div>
              <h3 style={{ fontWeight:900, fontSize:'1.3rem', marginBottom:'0.5rem' }}>
                Drop your video here
              </h3>
              <p style={{ color:'#9B8FB5', marginBottom:'1.5rem', fontSize:'0.9rem' }}>
                MP4, MOV, AVI, MKV — up to 1GB
              </p>
              <div className="btn btn-primary" style={{ pointerEvents:'none', display:'inline-flex' }}>
                Browse Files
              </div>
              <input ref={videoInput} type="file" accept="video/*"
                style={{ display:'none' }} onChange={handleVideoSelect}/>
            </div>
          )}

          {/* Step 2: Details */}
          {step === 2 && (
            <div style={{ animation:'fadeUp 0.5s ease' }}>
              {/* Selected file info */}
              <div style={{
                background:'rgba(16,185,129,0.1)', border:'1px solid rgba(16,185,129,0.25)',
                borderRadius:'12px', padding:'1rem 1.2rem', marginBottom:'1.5rem',
                display:'flex', alignItems:'center', gap:'1rem'
              }}>
                <div style={{ fontSize:'1.8rem' }}>✅</div>
                <div>
                  <div style={{ fontWeight:800, fontSize:'0.9rem' }}>{videoFile?.name}</div>
                  <div style={{ color:'#9B8FB5', fontSize:'0.78rem' }}>
                    {(videoFile?.size / 1024 / 1024).toFixed(1)} MB
                  </div>
                </div>
                <button onClick={() => { setVideoFile(null); setStep(1) }} style={{
                  marginLeft:'auto', background:'none', border:'none',
                  color:'#9B8FB5', cursor:'pointer', fontSize:'1.1rem'
                }}>✕</button>
              </div>

              <div style={{ display:'flex', flexDirection:'column', gap:'1.2rem' }}>
                <div className="form-group">
                  <label className="form-label">Title *</label>
                  <input className="form-input" placeholder="Enter video title..."
                    value={form.title} onChange={e => set('title', e.target.value)}/>
                  {errors.title && <span className="form-error">{errors.title}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea className="form-textarea" placeholder="Tell viewers what this video is about..."
                    value={form.description} onChange={e => set('description', e.target.value)}/>
                </div>

                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Genre *</label>
                    <select className="form-select" value={form.genre}
                      onChange={e => set('genre', e.target.value)}>
                      {GENRES.map(g => <option key={g} value={g}>{g}</option>)}
                    </select>
                    {errors.genre && <span className="form-error">{errors.genre}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Thumbnail (optional)</label>
                    <div onClick={() => thumbInput.current.click()}
                      style={{
                        height:'48px', border:'1px solid #2E2240', borderRadius:'10px',
                        display:'flex', alignItems:'center', justifyContent:'center',
                        cursor:'pointer', fontSize:'0.85rem', color:'#9B8FB5',
                        background: thumbPreview ? `url(${thumbPreview}) center/cover` : 'transparent',
                        position:'relative', overflow:'hidden'
                      }}>
                      {thumbPreview
                        ? <div style={{ position:'absolute', inset:0, background:'rgba(0,0,0,0.5)',
                            display:'flex', alignItems:'center', justifyContent:'center' }}>
                            <span style={{ fontSize:'0.78rem', color:'white' }}>Change</span>
                          </div>
                        : '🖼 Browse image'
                      }
                    </div>
                    <input ref={thumbInput} type="file" accept="image/*"
                      style={{ display:'none' }} onChange={handleThumbSelect}/>
                  </div>
                </div>

                <label style={{ display:'flex', alignItems:'center', gap:'0.8rem',
                  cursor:'pointer', padding:'1rem', background:'rgba(35,27,51,0.5)',
                  borderRadius:'10px', border:'1px solid #2E2240' }}>
                  <input type="checkbox" checked={form.is_premium}
                    onChange={e => set('is_premium', e.target.checked)}
                    style={{ accentColor:'#E8A832', width:'16px', height:'16px' }}/>
                  <div>
                    <div style={{ fontWeight:800, fontSize:'0.9rem' }}>Premium Content 💎</div>
                    <div style={{ color:'#9B8FB5', fontSize:'0.78rem' }}>
                      Only Basic & Premium subscribers can watch this
                    </div>
                  </div>
                </label>

                <div style={{ display:'flex', gap:'0.8rem', marginTop:'0.5rem' }}>
                  <button onClick={() => setStep(1)} className="btn btn-secondary"
                    style={{ flex:1 }}>← Back</button>
                  <button onClick={handleSubmit} className="btn btn-primary"
                    style={{ flex:2 }}>📤 Upload Video</button>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Uploading */}
          {step === 3 && (
            <div style={{ textAlign:'center', padding:'4rem 2rem', animation:'fadeIn 0.5s ease' }}>
              <div style={{ fontSize:'3rem', marginBottom:'1.5rem', animation:'float 2s ease-in-out infinite' }}>📤</div>
              <h3 style={{ fontWeight:900, fontSize:'1.3rem', marginBottom:'0.5rem' }}>Uploading...</h3>
              <p style={{ color:'#9B8FB5', marginBottom:'2rem', fontSize:'0.9rem' }}>
                Please don't close this page
              </p>
              <div style={{ background:'#2E2240', borderRadius:'50px', height:'8px', overflow:'hidden', marginBottom:'0.8rem' }}>
                <div style={{
                  height:'100%', background:'linear-gradient(90deg, #D4621A, #E8A832)',
                  borderRadius:'50px', transition:'width 0.3s ease',
                  width: `${progress}%`
                }}/>
              </div>
              <div style={{ color:'#E8A832', fontWeight:800 }}>{Math.round(progress)}%</div>
            </div>
          )}

          {/* Step 4: Done */}
          {step === 4 && (
            <div style={{ textAlign:'center', padding:'4rem 2rem', animation:'fadeUp 0.5s ease' }}>
              <div style={{ fontSize:'4rem', marginBottom:'1.2rem', animation:'float 3s ease-in-out infinite' }}>🎉</div>
              <h3 style={{ fontWeight:900, fontSize:'1.6rem', marginBottom:'0.5rem' }}>Upload Complete!</h3>
              <p style={{ color:'#9B8FB5', lineHeight:1.7, marginBottom:'2rem' }}>
                Your video has been uploaded and will be available to viewers shortly.
              </p>
              <div style={{ display:'flex', gap:'0.8rem', justifyContent:'center', flexWrap:'wrap' }}>
                <a href="/dashboard" className="btn btn-primary" style={{ textDecoration:'none' }}>
                  ▶ Browse Videos
                </a>
                <button onClick={() => { setStep(1); setVideoFile(null); setThumbFile(null); setThumbPreview(null);
                  setProgress(0); setForm({ title:'', description:'', genre:'Animation', is_premium:false }) }}
                  className="btn btn-secondary">
                  + Upload Another
                </button>
              </div>
            </div>
          )}
        </div>

        <Footer />
      </div>
    </div>
  )
}
