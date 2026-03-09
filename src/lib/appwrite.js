import { Client, Account, Databases, Storage, Query, ID } from 'appwrite'

// ── CONFIG ──────────────────────────────────────────────────────────
const ENDPOINT   = import.meta.env.VITE_APPWRITE_ENDPOINT   || 'https://cloud.appwrite.io/v1'
const PROJECT_ID = import.meta.env.VITE_APPWRITE_PROJECT_ID || 'YOUR_PROJECT_ID'

export const DB_ID          = import.meta.env.VITE_APPWRITE_DATABASE_ID            || 'bongotoons_db'
export const VIDEOS_COL     = import.meta.env.VITE_APPWRITE_VIDEOS_COLLECTION_ID   || 'videos'
export const PROFILES_COL   = import.meta.env.VITE_APPWRITE_PROFILES_COLLECTION_ID || 'user_profiles'
export const COMMENTS_COL   = import.meta.env.VITE_APPWRITE_COMMENTS_COLLECTION_ID || 'comments'
export const VIDEOS_BUCKET  = import.meta.env.VITE_APPWRITE_VIDEOS_BUCKET_ID       || 'videos_bucket'
export const THUMBS_BUCKET  = import.meta.env.VITE_APPWRITE_THUMBNAILS_BUCKET_ID   || 'thumbnails_bucket'

// ── CLIENT ──────────────────────────────────────────────────────────
export const client = new Client()
client.setEndpoint(ENDPOINT).setProject(PROJECT_ID)

export const account   = new Account(client)
export const databases = new Databases(client)
export const storage   = new Storage(client)
export { ID, Query }

// ── AUTH SERVICES ───────────────────────────────────────────────────
export const authService = {
  async register(email, password, name) {
    const user = await account.create(ID.unique(), email, password, name)
    await authService.login(email, password)
    await profileService.createProfile(user.$id, name, email)
    return user
  },

  async login(email, password) {
    // Try each method name — covers all Appwrite SDK versions
    const methods = [
      () => account.createEmailPasswordSession(email, password), // v13
      () => account.createEmailSession(email, password),         // v9–v12
      () => account.createSession(email, password),              // very old
    ]
    for (const method of methods) {
      try {
        return await method()
      } catch (e) {
        if (e.message?.includes('is not a function')) continue
        throw e // real error (wrong password, etc.) — stop and throw
      }
    }
    throw new Error('Appwrite SDK version not supported. Run: npm install appwrite@13.0.2')
  },

  async logout() {
    return await account.deleteSession('current')
  },

  async getCurrentUser() {
    try {
      return await account.get()
    } catch {
      return null
    }
  },

  async updateName(name) {
    return await account.updateName(name)
  },

  async updatePassword(newPass, oldPass) {
    return await account.updatePassword(newPass, oldPass)
  },

  async sendRecovery(email) {
    return await account.createRecovery(
      email,
      `${import.meta.env.VITE_APP_URL}/reset-password`
    )
  }
}

// ── PROFILE SERVICES ─────────────────────────────────────────────────
export const profileService = {
  async createProfile(userId, name, email) {
    return await databases.createDocument(DB_ID, PROFILES_COL, userId, {
      user_id: userId,
      username: name,
      email,
      subscription_tier: 'free',
      watch_count: 0,
      upload_count: 0,
      bio: '',
      joined_at: new Date().toISOString()
    })
  },

  async getProfile(userId) {
    try {
      return await databases.getDocument(DB_ID, PROFILES_COL, userId)
    } catch {
      return null
    }
  },

  async updateProfile(userId, data) {
    return await databases.updateDocument(DB_ID, PROFILES_COL, userId, data)
  },

  async upgradeSubscription(userId, tier) {
    const expiry = new Date()
    expiry.setMonth(expiry.getMonth() + 1)
    return await databases.updateDocument(DB_ID, PROFILES_COL, userId, {
      subscription_tier: tier,
      subscription_expiry: expiry.toISOString()
    })
  }
}

// ── VIDEO SERVICES ───────────────────────────────────────────────────
export const videoService = {
  // Upload video file to storage
  async uploadVideoFile(file, onProgress) {
    return await storage.createFile(
      VIDEOS_BUCKET, ID.unique(), file,
      undefined,
      (progress) => { if (onProgress) onProgress(progress.progress) }
    )
  },

  // Upload thumbnail
  async uploadThumbnail(file) {
    return await storage.createFile(THUMBS_BUCKET, ID.unique(), file)
  },

  // Create video document
  async createVideo(data) {
    return await databases.createDocument(DB_ID, VIDEOS_COL, ID.unique(), {
      ...data,
      views: 0,
      likes: 0,
      status: 'approved', // auto-approve for demo
      created_at: new Date().toISOString()
    })
  },

  // Get all videos (with optional filters)
  async getVideos(genre = null, limit = 20, offset = 0) {
    const queries = [
      Query.equal('status', 'approved'),
      Query.orderDesc('created_at'),
      Query.limit(limit),
      Query.offset(offset)
    ]
    if (genre) queries.push(Query.equal('genre', genre))
    return await databases.listDocuments(DB_ID, VIDEOS_COL, queries)
  },

  // Search videos
  async searchVideos(term) {
    return await databases.listDocuments(DB_ID, VIDEOS_COL, [
      Query.search('title', term),
      Query.equal('status', 'approved'),
      Query.limit(20)
    ])
  },

  // Get single video
  async getVideo(videoId) {
    return await databases.getDocument(DB_ID, VIDEOS_COL, videoId)
  },

  // Increment view count
  async incrementViews(videoId, currentViews) {
    return await databases.updateDocument(DB_ID, VIDEOS_COL, videoId, {
      views: currentViews + 1
    })
  },

  // Like/unlike video
  async toggleLike(videoId, currentLikes, liked) {
    return await databases.updateDocument(DB_ID, VIDEOS_COL, videoId, {
      likes: liked ? currentLikes - 1 : currentLikes + 1
    })
  },

  // Get user's videos
  async getUserVideos(userId) {
    return await databases.listDocuments(DB_ID, VIDEOS_COL, [
      Query.equal('uploader_id', userId),
      Query.orderDesc('created_at'),
      Query.limit(50)
    ])
  },

  // Delete video
  async deleteVideo(videoId, videoFileId, thumbnailId) {
    await databases.deleteDocument(DB_ID, VIDEOS_COL, videoId)
    if (videoFileId) await storage.deleteFile(VIDEOS_BUCKET, videoFileId)
    if (thumbnailId) await storage.deleteFile(THUMBS_BUCKET, thumbnailId)
  },

  // Get video stream URL (Appwrite storage supports range requests)
  getVideoUrl(fileId) {
    return `${ENDPOINT}/storage/buckets/${VIDEOS_BUCKET}/files/${fileId}/view?project=${PROJECT_ID}`
  },

  // Get thumbnail URL
  getThumbnailUrl(fileId, width = 400, height = 225) {
    return `${ENDPOINT}/storage/buckets/${THUMBS_BUCKET}/files/${fileId}/preview?project=${PROJECT_ID}&width=${width}&height=${height}&gravity=center`
  }
}

// ── COMMENT SERVICES ─────────────────────────────────────────────────
export const commentService = {
  async addComment(videoId, userId, username, content) {
    return await databases.createDocument(DB_ID, COMMENTS_COL, ID.unique(), {
      video_id: videoId, user_id: userId,
      username, content,
      created_at: new Date().toISOString()
    })
  },

  async getComments(videoId) {
    return await databases.listDocuments(DB_ID, COMMENTS_COL, [
      Query.equal('video_id', videoId),
      Query.orderDesc('created_at'),
      Query.limit(50)
    ])
  },

  async deleteComment(commentId) {
    return await databases.deleteDocument(DB_ID, COMMENTS_COL, commentId)
  }
}

// ── DEMO DATA (used when Appwrite not configured) ────────────────────
export const DEMO_VIDEOS = [
  {
    $id: 'demo1', title: 'Big Buck Bunny', genre: 'Animation',
    description: 'A large and lovable rabbit deals with bullying from smaller animals.',
    uploader_name: 'Bongotoons Studio', views: 12450, likes: 892, duration: 596,
    is_premium: false, status: 'approved',
    demo_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    demo_thumb: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Big_buck_bunny_poster_big.jpg/220px-Big_buck_bunny_poster_big.jpg',
    created_at: new Date(Date.now() - 86400000).toISOString()
  },
  {
    $id: 'demo2', title: "Elephant's Dream", genre: 'Animation',
    description: 'Two strange characters explore a capricious mechanical world.',
    uploader_name: 'Blender Foundation', views: 8920, likes: 634, duration: 654,
    is_premium: false, status: 'approved',
    demo_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    demo_thumb: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Elephants_Dream_s5_both.jpg/220px-Elephants_Dream_s5_both.jpg',
    created_at: new Date(Date.now() - 172800000).toISOString()
  },
  {
    $id: 'demo3', title: 'For Bigger Blazes', genre: 'Bongo Movies',
    description: 'An exciting action-packed short film with stunning cinematography.',
    uploader_name: 'Nairobi Films', views: 5310, likes: 441, duration: 15,
    is_premium: true, status: 'approved',
    demo_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    demo_thumb: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400&h=225&fit=crop',
    created_at: new Date(Date.now() - 259200000).toISOString()
  },
  {
    $id: 'demo4', title: 'Subaru Outback', genre: 'Cartoons',
    description: 'A fun animated adventure across the African savanna.',
    uploader_name: 'Toon Africa', views: 3200, likes: 298, duration: 15,
    is_premium: false, status: 'approved',
    demo_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4',
    demo_thumb: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=400&h=225&fit=crop',
    created_at: new Date(Date.now() - 345600000).toISOString()
  },
  {
    $id: 'demo5', title: 'Tears of Steel', genre: 'Bongo Movies',
    description: 'A sci-fi drama about robots and humanity in East Africa.',
    uploader_name: 'Blender Institute', views: 7800, likes: 612, duration: 734,
    is_premium: true, status: 'approved',
    demo_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    demo_thumb: 'https://images.unsplash.com/photo-1518929458119-e5bf444c30f4?w=400&h=225&fit=crop',
    created_at: new Date(Date.now() - 432000000).toISOString()
  },
  {
    $id: 'demo6', title: 'Cosmos Laundromat', genre: 'Animation',
    description: 'A man on a desolate island finds himself in a surreal after-life journey.',
    uploader_name: 'Blender Foundation', views: 9100, likes: 780, duration: 2159,
    is_premium: true, status: 'approved',
    demo_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
    demo_thumb: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=400&h=225&fit=crop',
    created_at: new Date(Date.now() - 518400000).toISOString()
  }
]

export const SUBSCRIPTION_PLANS = {
  free: {
    name: 'Free',
    price: 0,
    currency: 'KES',
    features: ['3 videos per day', 'SD quality (480p)', 'Basic content library', 'No uploads'],
    limits: { dailyWatch: 3, quality: '480p', canUpload: false },
    color: 'var(--dim)'
  },
  basic: {
    name: 'Basic',
    price: 299,
    currency: 'KES',
    features: ['Unlimited videos', 'HD quality (720p)', 'Full content library', 'Upload up to 5 videos/month', 'No ads'],
    limits: { dailyWatch: Infinity, quality: '720p', canUpload: true, uploadLimit: 5 },
    color: 'var(--orange)'
  },
  premium: {
    name: 'Premium',
    price: 599,
    currency: 'KES',
    features: ['Unlimited everything', '4K quality', 'Exclusive content', 'Unlimited uploads', 'Creator dashboard', 'Priority support'],
    limits: { dailyWatch: Infinity, quality: '4K', canUpload: true, uploadLimit: Infinity },
    color: 'var(--gold)'
  }
}
