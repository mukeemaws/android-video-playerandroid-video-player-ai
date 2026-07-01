export interface VideoItem {
  id: string;
  name: string;
  url: string;
  duration: number; // in seconds
  size: number; // in bytes
  dateAdded: string; // ISO format
  resolution: string; // "1920x1080", "1280x720", etc.
  folder: string; // "/sdcard/Movies", "/sdcard/Download", etc.
  thumbnailUrl?: string; // canvas data URL or placeholder
  isFavorite: boolean;
  playbackPosition: number; // in seconds, for resume playback
  codec: string; // e.g. "H.264 / AVC", "HEVC / H.265"
  bitrate: string; // e.g. "3.5 Mbps"
}

export interface Playlist {
  id: string;
  name: string;
  videoIds: string[];
  dateCreated: string;
}

export interface HistoryItem {
  videoId: string;
  lastPlayed: string; // ISO format
  position: number; // last playback position
}

export interface FolderItem {
  name: string;
  path: string;
  videoCount: number;
}

export type SortField = 'name' | 'dateAdded' | 'size' | 'duration';
export type SortOrder = 'asc' | 'desc';

export interface FilterOptions {
  searchQuery: string;
  folder: string | null;
  durationRange: 'all' | 'short' | 'medium' | 'long'; // short < 30s, medium 30s-5m, long > 5m
  resolution: 'all' | '1080p' | '720p' | '4k' | 'other';
}

export interface ThemeConfig {
  mode: 'light' | 'dark';
  colorPalette: 'immersive-ui' | 'dynamic-blue' | 'dynamic-green' | 'dynamic-orange' | 'dynamic-lavender' | 'dynamic-charcoal';
}
