// Image sizes of the social networks, as their own help pages recommend them.
// Checked 2026-12-11; check again when a network changes its layout.

export interface SocialSize {
  id: string
  /** [id, en] */
  label: [string, string]
  group: string
  w: number
  h: number
  /** Shown as a circle on the network (profile photos): preview draws the circle. */
  round?: boolean
}

export const CHECKED = '2026-12-11'

export const SIZES: SocialSize[] = [
  { id: 'ig-square', group: 'Instagram', label: ['Feed 1:1', 'Feed 1:1'], w: 1080, h: 1080 },
  { id: 'ig-portrait', group: 'Instagram', label: ['Feed 4:5', 'Feed 4:5'], w: 1080, h: 1350 },
  { id: 'ig-story', group: 'Instagram', label: ['Story / Reels 9:16', 'Story / Reels 9:16'], w: 1080, h: 1920 },
  { id: 'tiktok', group: 'TikTok', label: ['Video / foto 9:16', 'Video / photo 9:16'], w: 1080, h: 1920 },
  { id: 'yt-thumb', group: 'YouTube', label: ['Thumbnail', 'Thumbnail'], w: 1280, h: 720 },
  { id: 'yt-banner', group: 'YouTube', label: ['Banner channel', 'Channel banner'], w: 2560, h: 1440 },
  { id: 'fb-cover', group: 'Facebook', label: ['Sampul halaman', 'Page cover'], w: 1640, h: 624 },
  { id: 'fb-post', group: 'Facebook', label: ['Postingan / link', 'Post / link'], w: 1200, h: 630 },
  { id: 'li-banner', group: 'LinkedIn', label: ['Banner profil', 'Profile banner'], w: 1584, h: 396 },
  { id: 'li-post', group: 'LinkedIn', label: ['Postingan', 'Post'], w: 1200, h: 627 },
  { id: 'x-header', group: 'X', label: ['Header', 'Header'], w: 1500, h: 500 },
  { id: 'x-post', group: 'X', label: ['Gambar postingan 16:9', 'Post image 16:9'], w: 1600, h: 900 },
  { id: 'profile', group: 'Semua', label: ['Foto profil (bulat)', 'Profile photo (round)'], w: 800, h: 800, round: true },
  { id: 'wa-status', group: 'WhatsApp', label: ['Status 9:16', 'Status 9:16'], w: 1080, h: 1920 },
]
