import { VideoItem } from './types';

export const INITIAL_VIDEOS: VideoItem[] = [
  {
    id: 'vid_1',
    name: 'Big Buck Bunny (Blender Animation)',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    duration: 596,
    size: 158 * 1024 * 1024, // 158 MB
    dateAdded: '2026-06-15T14:32:00Z',
    resolution: '1280x720',
    folder: '/sdcard/Movies',
    isFavorite: true,
    playbackPosition: 0,
    codec: 'H.264 / AAC',
    bitrate: '2.1 Mbps'
  },
  {
    id: 'vid_2',
    name: 'Elephants Dream (Sci-Fi Short)',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    duration: 653,
    size: 215 * 1024 * 1024, // 215 MB
    dateAdded: '2026-05-20T09:15:00Z',
    resolution: '1280x720',
    folder: '/sdcard/Movies',
    isFavorite: false,
    playbackPosition: 0,
    codec: 'H.264 / AAC',
    bitrate: '2.5 Mbps'
  },
  {
    id: 'vid_3',
    name: 'For Bigger Blazes (Action Teaser)',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    duration: 15,
    size: 14 * 1024 * 1024, // 14 MB
    dateAdded: '2026-06-28T18:45:00Z',
    resolution: '1920x1080',
    folder: '/sdcard/Download',
    isFavorite: false,
    playbackPosition: 0,
    codec: 'H.264 / AAC',
    bitrate: '7.2 Mbps'
  },
  {
    id: 'vid_4',
    name: 'For Bigger Escapes (Adventure Clip)',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    duration: 15,
    size: 12 * 1024 * 1024, // 12 MB
    dateAdded: '2026-06-29T21:10:00Z',
    resolution: '1920x1080',
    folder: '/sdcard/Download',
    isFavorite: true,
    playbackPosition: 0,
    codec: 'H.264 / AAC',
    bitrate: '6.4 Mbps'
  },
  {
    id: 'vid_5',
    name: 'For Bigger Fun (Comedy Clip)',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    duration: 15,
    size: 11 * 1024 * 1024, // 11 MB
    dateAdded: '2026-06-29T22:05:00Z',
    resolution: '1920x1080',
    folder: '/sdcard/WhatsApp/Video',
    isFavorite: false,
    playbackPosition: 0,
    codec: 'H.264 / AAC',
    bitrate: '5.9 Mbps'
  },
  {
    id: 'vid_6',
    name: 'Sintel (Official Blender Open Movie)',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    duration: 888,
    size: 245 * 1024 * 1024, // 245 MB
    dateAdded: '2026-04-10T12:00:00Z',
    resolution: '1280x720',
    folder: '/sdcard/Movies',
    isFavorite: false,
    playbackPosition: 0,
    codec: 'H.264 / MP3',
    bitrate: '2.2 Mbps'
  }
];

export const MOCK_SUBTITLES = [
  { start: 0, end: 4, text: "[Cheerful upbeat music playing]" },
  { start: 4, end: 8, text: "Welcome to VPlay - The Ultimate Android Media Player." },
  { start: 8, end: 12, text: "Supporting swipe gestures for volume and brightness control." },
  { start: 12, end: 16, text: "Double tap to fast forward or rewind 10 seconds." },
  { start: 16, end: 20, text: "Adjust playback speed from 0.5x up to 2.0x." },
  { start: 20, end: 25, text: "Mark videos as favorites or compile playlists on the fly." },
  { start: 30, end: 35, text: "Enjoy high-definition, smooth ExoPlayer playback!" },
  { start: 50, end: 55, text: "Sit back and relax while the video plays on." },
  { start: 100, end: 105, text: "Beautiful Blender Open Animation continues..." },
  { start: 200, end: 205, text: "Showing subtitle support via SRT overlays." },
];
