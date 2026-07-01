import React, { useState, useEffect } from 'react';
import {
  INITIAL_VIDEOS
} from './mockData';
import { VideoItem, Playlist, HistoryItem, ThemeConfig } from './types';
import { getThemeColors } from './theme';
import { formatDuration, formatFileSize, formatDate } from './utils';

// Components
import AndroidPhoneFrame from './components/AndroidPhoneFrame';
import PermissionScreen from './components/PermissionScreen';
import VideoLibrary from './components/VideoLibrary';
import ExoPlayer from './components/ExoPlayer';
import ShareSheet from './components/ShareSheet';

// Icons for Details dialog
import { Film, Calendar, HardDrive, Cpu, Radio, FolderClosed, Zap, X, Volume2, Pause, Play } from 'lucide-react';

export default function App() {
  // Load initial settings from localStorage
  const [permissionsGranted, setPermissionsGranted] = useState<boolean>(() => {
    return localStorage.getItem('vplay_permissions') === 'granted';
  });

  const [videos, setVideos] = useState<VideoItem[]>(() => {
    const saved = localStorage.getItem('vplay_videos');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return INITIAL_VIDEOS;
      }
    }
    return INITIAL_VIDEOS;
  });

  const [playlists, setPlaylists] = useState<Playlist[]>(() => {
    const saved = localStorage.getItem('vplay_playlists');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
    return [];
  });

  const [history, setHistory] = useState<HistoryItem[]>(() => {
    const saved = localStorage.getItem('vplay_history');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
    return [];
  });

  const [themeConfig, setThemeConfig] = useState<ThemeConfig>(() => {
    const saved = localStorage.getItem('vplay_theme');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Migrating old default
        if (parsed.colorPalette === 'dynamic-blue') {
          parsed.colorPalette = 'immersive-ui';
        }
        return parsed;
      } catch {
        return { mode: 'dark', colorPalette: 'immersive-ui' };
      }
    }
    return { mode: 'dark', colorPalette: 'immersive-ui' };
  });

  // Player Navigation States
  const [playingVideo, setPlayingVideo] = useState<VideoItem | null>(null);
  const [isLandscape, setIsLandscape] = useState(false);

  // Background playback simulation state
  const [backgroundVideo, setBackgroundVideo] = useState<VideoItem | null>(null);
  const [isBackgroundAudioPlaying, setIsBackgroundAudioPlaying] = useState(false);

  // Dialog Overlays
  const [detailsVideo, setDetailsVideo] = useState<VideoItem | null>(null);
  const [sharingVideo, setSharingVideo] = useState<VideoItem | null>(null);

  // Sync to local storage on changes
  useEffect(() => {
    localStorage.setItem('vplay_videos', JSON.stringify(videos));
  }, [videos]);

  useEffect(() => {
    localStorage.setItem('vplay_playlists', JSON.stringify(playlists));
  }, [playlists]);

  useEffect(() => {
    localStorage.setItem('vplay_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('vplay_theme', JSON.stringify(themeConfig));
  }, [themeConfig]);

  // Handle direct share links (URL query params) on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const videoId = params.get('video');
    if (videoId) {
      const foundVideo = videos.find((v) => v.id === videoId);
      if (foundVideo) {
        setPermissionsGranted(true);
        localStorage.setItem('vplay_permissions', 'granted');
        setPlayingVideo(foundVideo);
        setIsLandscape(true);
        
        // Save to History state
        setHistory((prev) => {
          const filtered = prev.filter((h) => h.videoId !== foundVideo.id);
          const updated = [{ videoId: foundVideo.id, lastPlayed: new Date().toISOString(), position: foundVideo.playbackPosition }, ...filtered];
          return updated.slice(0, 30);
        });

        // Clean query parameter from URL so refreshing doesn't force replay
        const newUrl = window.location.pathname;
        window.history.replaceState({}, document.title, newUrl);
      }
    }
  }, []);

  // Handle granting permissions
  const handleGrantPermissions = () => {
    setPermissionsGranted(true);
    localStorage.setItem('vplay_permissions', 'granted');
  };

  // Play a video
  const handlePlayVideo = (video: VideoItem) => {
    // If background playing was active, stop background
    if (backgroundVideo?.id === video.id) {
      setBackgroundVideo(null);
      setIsBackgroundAudioPlaying(false);
    }

    setPlayingVideo(video);
    // Auto toggle landscape for standard videos
    setIsLandscape(true);

    // Save to History state
    setHistory((prev) => {
      const filtered = prev.filter((h) => h.videoId !== video.id);
      const updated = [{ videoId: video.id, lastPlayed: new Date().toISOString(), position: video.playbackPosition }, ...filtered];
      return updated.slice(0, 30); // Max 30 items history limit
    });
  };

  // Update saved playback position
  const handleUpdatePlaybackPosition = (videoId: string, position: number) => {
    setVideos((prev) =>
      prev.map((v) => (v.id === videoId ? { ...v, playbackPosition: position } : v))
    );
  };

  // Toggle Favorite
  const handleToggleFavorite = (videoId: string) => {
    setVideos((prev) =>
      prev.map((v) => (v.id === videoId ? { ...v, isFavorite: !v.isFavorite } : v))
    );
  };

  // File Scanning callbacks
  const handleAddVideo = (newVideo: VideoItem) => {
    setVideos((prev) => [newVideo, ...prev]);
  };

  const handleDeleteVideo = (videoId: string) => {
    setVideos((prev) => prev.filter((v) => v.id !== videoId));
    setHistory((prev) => prev.filter((h) => h.videoId !== videoId));
    setPlaylists((prev) =>
      prev.map((pl) => ({ ...pl, videoIds: pl.videoIds.filter((id) => id !== videoId) }))
    );
  };

  const handleRenameVideo = (videoId: string, newName: string) => {
    setVideos((prev) =>
      prev.map((v) => (v.id === videoId ? { ...v, name: newName } : v))
    );
  };

  // Playlist handlers
  const handleAddPlaylist = (name: string) => {
    const newPlaylist: Playlist = {
      id: `playlist_${Date.now()}`,
      name,
      videoIds: [],
      dateCreated: new Date().toISOString(),
    };
    setPlaylists((prev) => [...prev, newPlaylist]);
  };

  const handleAddVideoToPlaylist = (playlistId: string, videoId: string) => {
    setPlaylists((prev) =>
      prev.map((pl) =>
        pl.id === playlistId
          ? { ...pl, videoIds: pl.videoIds.includes(videoId) ? pl.videoIds : [...pl.videoIds, videoId] }
          : pl
      )
    );
  };

  const handleRemoveVideoFromPlaylist = (playlistId: string, videoId: string) => {
    setPlaylists((prev) =>
      prev.map((pl) =>
        pl.id === playlistId ? { ...pl, videoIds: pl.videoIds.filter((id) => id !== videoId) } : pl
      )
    );
  };

  // Play next video in queue
  const handleNextVideo = () => {
    if (!playingVideo) return;
    const currentIndex = videos.findIndex((v) => v.id === playingVideo.id);
    if (currentIndex !== -1 && currentIndex < videos.length - 1) {
      handlePlayVideo(videos[currentIndex + 1]);
    } else if (videos.length > 0) {
      handlePlayVideo(videos[0]); // Loop back to first
    }
  };

  // Background playback trigger inside player
  const handleToggleBackgroundPlayback = () => {
    if (playingVideo) {
      setBackgroundVideo(playingVideo);
      setIsBackgroundAudioPlaying(true);
      setPlayingVideo(null);
      setIsLandscape(false);
      alert(`Background Playback mode enabled for "${playingVideo.name}". Audio continues inside notification card!`);
    }
  };

  return (
    <AndroidPhoneFrame
      themeConfig={themeConfig}
      isLandscape={isLandscape}
      onToggleOrientation={() => setIsLandscape(!isLandscape)}
    >
      {/* 1. App Permission Request Guard */}
      {!permissionsGranted ? (
        <PermissionScreen onGrant={handleGrantPermissions} themeConfig={themeConfig} />
      ) : playingVideo ? (
        /* 2. Fullscreen ExoPlayer Screen */
        <ExoPlayer
          video={playingVideo}
          onBack={() => {
            setPlayingVideo(null);
            setIsLandscape(false);
          }}
          onUpdatePlaybackPosition={handleUpdatePlaybackPosition}
          isBackgroundEnabled={backgroundVideo?.id === playingVideo.id}
          onToggleBackground={handleToggleBackgroundPlayback}
          onShowDetails={setDetailsVideo}
          nextVideo={handleNextVideo}
        />
      ) : (
        /* 3. Primary App Workspace (Library & Playlists dashboard) */
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          
          {/* Simulated Active Background Playback system bar indicator */}
          {backgroundVideo && (
            <div className="bg-slate-900 border-b border-slate-800 p-2.5 flex items-center justify-between text-xs animate-slide-up z-10">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative flex items-center justify-center bg-sky-500/10 text-sky-400 p-1.5 rounded-xl flex-shrink-0">
                  <Volume2 size={14} className="animate-bounce" />
                </div>
                <div className="flex flex-col truncate">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Active Media Session</span>
                  <span className="font-bold text-slate-200 truncate max-w-[170px]">{backgroundVideo.name}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => handlePlayVideo(backgroundVideo)}
                  className="p-1 rounded-full hover:bg-white/10 text-sky-400 font-bold text-[10px] flex items-center gap-1 bg-sky-500/10 px-2"
                >
                  Open Player
                </button>
                <button
                  onClick={() => setIsBackgroundAudioPlaying(!isBackgroundAudioPlaying)}
                  className="p-1.5 rounded-full hover:bg-white/10 text-slate-300"
                >
                  {isBackgroundAudioPlaying ? <Pause size={14} /> : <Play size={14} />}
                </button>
                <button
                  onClick={() => {
                    setBackgroundVideo(null);
                    setIsBackgroundAudioPlaying(false);
                  }}
                  className="p-1.5 rounded-full hover:bg-white/10 text-slate-400"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          )}

          <VideoLibrary
            videos={videos}
            playlists={playlists}
            history={history}
            onPlayVideo={handlePlayVideo}
            onAddVideo={handleAddVideo}
            onDeleteVideo={handleDeleteVideo}
            onRenameVideo={handleRenameVideo}
            onToggleFavorite={handleToggleFavorite}
            onAddPlaylist={handleAddPlaylist}
            onAddVideoToPlaylist={handleAddVideoToPlaylist}
            onRemoveVideoFromPlaylist={handleRemoveVideoFromPlaylist}
            onClearHistory={() => setHistory([])}
            onShowDetails={setDetailsVideo}
            onShareVideo={setSharingVideo}
            themeConfig={themeConfig}
            onChangeTheme={setThemeConfig}
          />
        </div>
      )}

      {/* 4. Global Details Properties Dialog Bottom Sheet */}
      {detailsVideo && (
        <div
          className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
          onClick={() => setDetailsVideo(null)}
        >
          <div
            className="bg-slate-900 border border-slate-800 rounded-3xl p-4 w-full max-w-[300px] text-xs shadow-2xl flex flex-col gap-3 max-h-[85%] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2">
                <Film size={16} className="text-sky-400" />
                <span className="font-bold text-slate-100 text-sm">Media Properties</span>
              </div>
              <button onClick={() => setDetailsVideo(null)} className="text-slate-400 hover:text-slate-200">
                <X size={16} />
              </button>
            </div>

            <div className="flex flex-col gap-2.5 text-slate-300">
              {/* File Title */}
              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">File Name</span>
                <span className="font-bold text-slate-200 break-all">{detailsVideo.name}</span>
              </div>

              {/* Absolute Simulated Path */}
              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Relative Storage Path</span>
                <span className="font-mono text-[9px] text-sky-400 break-all">{detailsVideo.folder}/{detailsVideo.name}.mp4</span>
              </div>

              <div className="grid grid-cols-2 gap-3.5 pt-1">
                <div className="flex items-center gap-2">
                  <HardDrive size={14} className="text-slate-500" />
                  <div>
                    <span className="text-[9px] text-slate-500 block font-bold">FILE SIZE</span>
                    <span className="font-semibold text-slate-200 font-mono">{formatFileSize(detailsVideo.size)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Zap size={14} className="text-slate-500" />
                  <div>
                    <span className="text-[9px] text-slate-500 block font-bold">RESOLUTION</span>
                    <span className="font-semibold text-slate-200 font-mono">{detailsVideo.resolution}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Cpu size={14} className="text-slate-500" />
                  <div>
                    <span className="text-[9px] text-slate-500 block font-bold">CODEC</span>
                    <span className="font-semibold text-slate-200 font-mono">{detailsVideo.codec}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Radio size={14} className="text-slate-500" />
                  <div>
                    <span className="text-[9px] text-slate-500 block font-bold">BITRATE</span>
                    <span className="font-semibold text-slate-200 font-mono">{detailsVideo.bitrate}</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-800 pt-2.5 mt-1 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-slate-400">
                  <Calendar size={13} />
                  <span>Scanned on {formatDate(detailsVideo.dateAdded)}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                  <FolderClosed size={13} />
                  <span>Located in <strong className="text-slate-300 font-semibold">{detailsVideo.folder}</strong></span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setDetailsVideo(null)}
              className="mt-2 w-full text-center py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold transition-colors cursor-pointer"
            >
              Dismiss Info
            </button>
          </div>
        </div>
      )}

      {/* 5. Global Share Sheet Overlay */}
      {sharingVideo && (
        <ShareSheet
          video={sharingVideo}
          onClose={() => setSharingVideo(null)}
          themeConfig={themeConfig}
        />
      )}
    </AndroidPhoneFrame>
  );
}
