import React, { useRef, useState, useEffect } from 'react';
import {
  Play, Pause, RotateCcw, RotateCw, Volume2, VolumeX, Sun, Lock, Unlock,
  ChevronLeft, Settings, Subtitles, Maximize2, Minimize2, Video, Info,
  SkipForward, ChevronRight, Check
} from 'lucide-react';
import { VideoItem } from '../types';
import { formatDuration } from '../utils';
import { MOCK_SUBTITLES } from '../mockData';

interface ExoPlayerProps {
  video: VideoItem;
  onBack: () => void;
  onUpdatePlaybackPosition: (videoId: string, position: number) => void;
  isBackgroundEnabled: boolean;
  onToggleBackground: () => void;
  onShowDetails: (video: VideoItem) => void;
  nextVideo?: () => void;
}

export default function ExoPlayer({
  video,
  onBack,
  onUpdatePlaybackPosition,
  isBackgroundEnabled,
  onToggleBackground,
  onShowDetails,
  nextVideo,
}: ExoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // States
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(video.duration || 0);
  const [volume, setVolume] = useState(80); // 0 - 100
  const [brightness, setBrightness] = useState(70); // 0 - 100
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isLocked, setIsLocked] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [activeSubtitle, setActiveSubtitle] = useState('');
  const [subtitlesEnabled, setSubtitlesEnabled] = useState(true);
  const [customSRT, setCustomSRT] = useState<{ start: number; end: number; text: string }[]>([]);
  
  // HUD Overlays
  const [activeGesture, setActiveGesture] = useState<'volume' | 'brightness' | 'seek_forward' | 'seek_backward' | null>(null);
  const [gestureValue, setGestureValue] = useState(0);
  
  // Settings menu
  const [showSettings, setShowSettings] = useState(false);
  const [showSpeedSelector, setShowSpeedSelector] = useState(false);

  // Resume State
  const [showResumeToast, setShowResumeToast] = useState(false);
  const [savedPosition, setSavedPosition] = useState(0);

  // Drag tracking for gestures
  const dragStartY = useRef<number | null>(null);
  const dragStartVal = useRef<number>(0);
  const dragStartType = useRef<'volume' | 'brightness' | null>(null);

  // Auto hide controls
  useEffect(() => {
    if (!showControls || isLocked) return;
    const timeout = setTimeout(() => {
      setShowControls(false);
    }, 4500);
    return () => clearTimeout(timeout);
  }, [showControls, isLocked]);

  // Initial volume and speed configurations
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = volume / 100;
      videoRef.current.playbackRate = playbackSpeed;
    }
  }, [video]);

  // Check for resume playback position
  useEffect(() => {
    if (video.playbackPosition > 5 && video.playbackPosition < (video.duration - 10)) {
      setSavedPosition(video.playbackPosition);
      setShowResumeToast(true);
      // Auto hide resume toast after 6s
      const timer = setTimeout(() => {
        setShowResumeToast(false);
      }, 6000);
      return () => clearTimeout(timer);
    } else {
      setShowResumeToast(false);
    }
  }, [video.id]);

  // Handle subtitle updates
  useEffect(() => {
    if (!subtitlesEnabled) {
      setActiveSubtitle('');
      return;
    }

    const subsToSearch = customSRT.length > 0 ? customSRT : MOCK_SUBTITLES;
    const activeSub = subsToSearch.find(
      (s) => currentTime >= s.start && currentTime <= s.end
    );
    
    if (activeSub) {
      setActiveSubtitle(activeSub.text);
    } else {
      setActiveSubtitle('');
    }
  }, [currentTime, subtitlesEnabled, customSRT]);

  // Handle Playback Progress
  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const time = videoRef.current.currentTime;
      setCurrentTime(time);
      onUpdatePlaybackPosition(video.id, time);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration || video.duration);
    }
  };

  const togglePlay = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (isLocked) return;

    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current.play().then(() => {
          setIsPlaying(true);
        }).catch(() => {
          // Fallback if browser blocks autoplay
        });
      }
    }
    setShowControls(true);
  };

  const seekRelative = (seconds: number, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (isLocked) return;

    if (videoRef.current) {
      let newTime = videoRef.current.currentTime + seconds;
      if (newTime < 0) newTime = 0;
      if (newTime > duration) newTime = duration;
      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);

      // Trigger gesture overlay anim
      setActiveGesture(seconds > 0 ? 'seek_forward' : 'seek_backward');
      setTimeout(() => setActiveGesture(null), 800);
    }
    setShowControls(true);
  };

  // Drag Gesture Handlers
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isLocked) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const isRightHalf = x > rect.width / 2;

    dragStartY.current = e.clientY;
    if (isRightHalf) {
      dragStartType.current = 'volume';
      dragStartVal.current = volume;
    } else {
      dragStartType.current = 'brightness';
      dragStartVal.current = brightness;
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isLocked || !dragStartY.current || !dragStartType.current) return;
    
    const deltaY = dragStartY.current - e.clientY; // swipe up is positive
    const percentageChange = Math.round((deltaY / 180) * 100); // Scale sensitivity
    
    if (dragStartType.current === 'volume') {
      const newVolume = Math.max(0, Math.min(100, dragStartVal.current + percentageChange));
      setVolume(newVolume);
      if (videoRef.current) {
        videoRef.current.volume = newVolume / 100;
      }
      setActiveGesture('volume');
      setGestureValue(newVolume);
    } else if (dragStartType.current === 'brightness') {
      const newBrightness = Math.max(0, Math.min(100, dragStartVal.current + percentageChange));
      setBrightness(newBrightness);
      setActiveGesture('brightness');
      setGestureValue(newBrightness);
    }
  };

  const handleMouseUpOrLeave = () => {
    dragStartY.current = null;
    dragStartType.current = null;
    // Debounce hiding gesture HUD
    setTimeout(() => {
      if (dragStartY.current === null) {
        setActiveGesture(null);
      }
    }, 1000);
  };

  // Touch triggers for mobile simulators
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (isLocked || e.touches.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.touches[0].clientX - rect.left;
    const isRightHalf = x > rect.width / 2;

    dragStartY.current = e.touches[0].clientY;
    if (isRightHalf) {
      dragStartType.current = 'volume';
      dragStartVal.current = volume;
    } else {
      dragStartType.current = 'brightness';
      dragStartVal.current = brightness;
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (isLocked || !dragStartY.current || !dragStartType.current || e.touches.length === 0) return;
    
    const deltaY = dragStartY.current - e.touches[0].clientY;
    const percentageChange = Math.round((deltaY / 150) * 100);
    
    if (dragStartType.current === 'volume') {
      const newVolume = Math.max(0, Math.min(100, dragStartVal.current + percentageChange));
      setVolume(newVolume);
      if (videoRef.current) {
        videoRef.current.volume = newVolume / 100;
      }
      setActiveGesture('volume');
      setGestureValue(newVolume);
    } else if (dragStartType.current === 'brightness') {
      const newBrightness = Math.max(0, Math.min(100, dragStartVal.current + percentageChange));
      setBrightness(newBrightness);
      setActiveGesture('brightness');
      setGestureValue(newBrightness);
    }
  };

  // Double tap to seek
  const lastTap = useRef<number>(0);
  const handleVideoTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const now = Date.now();
    const DOUBLE_PRESS_DELAY = 300;
    
    if (now - lastTap.current < DOUBLE_PRESS_DELAY) {
      // Double tap!
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      if (x > rect.width / 2) {
        seekRelative(10);
      } else {
        seekRelative(-10);
      }
    } else {
      // Single tap
      setShowControls((prev) => !prev);
    }
    lastTap.current = now;
  };

  // Handle seeking from seeker
  const handleSliderSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isLocked) return;
    const newTime = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = newTime;
    }
    setCurrentTime(newTime);
  };

  const acceptResume = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = savedPosition;
      setCurrentTime(savedPosition);
      if (!isPlaying) {
        videoRef.current.play().then(() => setIsPlaying(true));
      }
    }
    setShowResumeToast(false);
  };

  // Speed selection
  const changeSpeed = (speed: number) => {
    setPlaybackSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
    setShowSpeedSelector(false);
    setShowSettings(false);
  };

  // Native Picture-in-Picture Trigger
  const triggerNativePiP = async () => {
    try {
      if (videoRef.current && document.pictureInPictureEnabled) {
        if (document.pictureInPictureElement) {
          await document.exitPictureInPicture();
        } else {
          await videoRef.current.requestPictureInPicture();
        }
      }
    } catch (err) {
      console.warn("Native PiP failed, or not supported on local sample context:", err);
    }
  };

  // Subtitles Upload (SRT Parsing)
  const handleSRTUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const parsed = parseSRT(text);
      setCustomSRT(parsed);
      setSubtitlesEnabled(true);
      alert(`Loaded ${parsed.length} subtitles from SRT file!`);
    };
    reader.readAsText(file);
  };

  // Clean simple SRT parser
  const parseSRT = (data: string): { start: number; end: number; text: string }[] => {
    const items: { start: number; end: number; text: string }[] = [];
    const blocks = data.replace(/\r\n/g, '\n').split('\n\n');

    for (const block of blocks) {
      const lines = block.split('\n');
      if (lines.length >= 3) {
        const timeLine = lines[1];
        const match = timeLine.match(/(\d+):(\d+):(\d+),(\d+)\s*-->\s*(\d+):(\d+):(\d+),(\d+)/);
        
        if (match) {
          const startSec = parseInt(match[1]) * 3600 + parseInt(match[2]) * 60 + parseInt(match[3]) + parseInt(match[4]) / 1000;
          const endSec = parseInt(match[5]) * 3600 + parseInt(match[6]) * 60 + parseInt(match[7]) + parseInt(match[8]) / 1000;
          const textStr = lines.slice(2).join(' ');
          items.push({ start: startSec, end: endSec, text: textStr });
        }
      }
    }
    return items;
  };

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 bg-black flex flex-col justify-between overflow-hidden z-40 text-white select-none group"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUpOrLeave}
      onMouseLeave={handleMouseUpOrLeave}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleMouseUpOrLeave}
    >
      {/* Dynamic Simulated Brightness overlay (negative dim) */}
      <div
        className="absolute inset-0 pointer-events-none bg-black transition-opacity"
        style={{ opacity: 1 - (brightness / 100) }}
      />

      {/* Actual HTML5 Video element */}
      <video
        ref={videoRef}
        src={video.url}
        className="w-full h-full object-contain absolute inset-0"
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onClick={handleVideoTap}
        playsInline
        autoPlay
      />

      {/* Subtitles Overlay */}
      {subtitlesEnabled && activeSubtitle && (
        <div className="absolute bottom-16 left-4 right-4 text-center z-40 pointer-events-none">
          <span className="bg-black/85 text-sm md:text-base font-semibold px-3 py-1.5 rounded-lg shadow-md border border-neutral-800 text-center inline-block max-w-[80%] leading-snug">
            {activeSubtitle}
          </span>
        </div>
      )}

      {/* Gesture HUD (Floating central visual feedback) */}
      {activeGesture && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-50">
          <div className="bg-black/75 backdrop-blur-md px-5 py-3 rounded-2xl flex flex-col items-center gap-2 shadow-2xl border border-neutral-800 scale-100 transition-transform">
            {activeGesture === 'volume' && (
              <>
                <Volume2 size={32} className="text-sky-400 animate-bounce" />
                <span className="text-xs font-mono font-bold">Volume</span>
                <div className="w-24 h-1.5 bg-neutral-800 rounded-full overflow-hidden">
                  <div className="bg-sky-400 h-full" style={{ width: `${gestureValue}%` }} />
                </div>
                <span className="text-xs font-bold font-mono">{gestureValue}%</span>
              </>
            )}
            {activeGesture === 'brightness' && (
              <>
                <Sun size={32} className="text-amber-400 animate-pulse" />
                <span className="text-xs font-mono font-bold">Brightness</span>
                <div className="w-24 h-1.5 bg-neutral-800 rounded-full overflow-hidden">
                  <div className="bg-amber-400 h-full" style={{ width: `${gestureValue}%` }} />
                </div>
                <span className="text-xs font-bold font-mono">{gestureValue}%</span>
              </>
            )}
            {activeGesture === 'seek_forward' && (
              <div className="flex flex-col items-center gap-1">
                <SkipForward size={28} className="text-sky-400 animate-pulse" />
                <span className="text-xs font-mono font-bold">+10s</span>
              </div>
            )}
            {activeGesture === 'seek_backward' && (
              <div className="flex flex-col items-center gap-1">
                <SkipForward size={28} className="text-sky-400 animate-pulse -scale-x-100" />
                <span className="text-xs font-mono font-bold">-10s</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Resume snackbar toast */}
      {showResumeToast && (
        <div className="absolute top-14 left-4 right-4 z-50 bg-slate-900/90 border border-slate-700/80 backdrop-blur-md rounded-xl p-3 shadow-xl flex items-center justify-between text-xs transition-all duration-300 transform translate-y-0 scale-100">
          <div className="flex flex-col gap-0.5">
            <span className="font-semibold text-slate-100">Resume playback?</span>
            <span className="text-[10px] text-slate-400">
              Last saved point was {formatDuration(savedPosition)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowResumeToast(false)}
              className="px-2.5 py-1 rounded bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer font-medium"
            >
              Restart
            </button>
            <button
              onClick={acceptResume}
              className="px-3 py-1 rounded bg-sky-500 text-white font-semibold shadow-md hover:bg-sky-600 cursor-pointer"
            >
              Resume
            </button>
          </div>
        </div>
      )}

      {/* Locked mode tiny unlock controller */}
      {isLocked && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsLocked(false);
            setShowControls(true);
          }}
          className="absolute right-4 top-12 z-50 bg-black/60 border border-neutral-700 p-2.5 rounded-full hover:bg-black/80 shadow-lg text-rose-400 hover:scale-105 active:scale-95 transition-all cursor-pointer"
          title="Unlock Player"
        >
          <Unlock size={20} />
        </button>
      )}

      {/* Top Controls Overlay */}
      {showControls && !isLocked && (
        <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/80 to-transparent flex items-center justify-between z-40 transition-opacity">
          <div className="flex items-center gap-3">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onBack();
              }}
              className="p-1.5 rounded-full hover:bg-white/10 cursor-pointer text-slate-200"
            >
              <ChevronLeft size={22} />
            </button>
            <div className="flex flex-col">
              <span className="text-xs text-slate-300 uppercase tracking-widest font-semibold flex items-center gap-1">
                <Video size={10} className="text-sky-400" />
                ExoPlayer (Media3)
              </span>
              <span className="text-sm font-bold truncate max-w-[180px] sm:max-w-md text-white">
                {video.name}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Background Playback button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleBackground();
              }}
              className={`p-1.5 rounded-full hover:bg-white/10 cursor-pointer transition-colors ${
                isBackgroundEnabled ? 'text-sky-400 bg-sky-950/20' : 'text-slate-200'
              }`}
              title="Toggle Background Play"
            >
              <Info size={18} />
            </button>

            {/* Subtitles Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSubtitlesEnabled(!subtitlesEnabled);
              }}
              className={`p-1.5 rounded-full hover:bg-white/10 cursor-pointer transition-colors ${
                subtitlesEnabled ? 'text-sky-400' : 'text-slate-400'
              }`}
              title="Toggle Subtitles"
            >
              <Subtitles size={18} />
            </button>

            {/* PiP Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                triggerNativePiP();
              }}
              className="p-1.5 rounded-full hover:bg-white/10 cursor-pointer text-slate-200"
              title="Picture-in-Picture"
            >
              <Maximize2 size={16} />
            </button>

            {/* Settings toggler */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowSettings(!showSettings);
              }}
              className="p-1.5 rounded-full hover:bg-white/10 cursor-pointer text-slate-200"
            >
              <Settings size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Settings Menu Dropdown */}
      {showSettings && !isLocked && (
        <div
          className="absolute right-4 top-14 bg-slate-950/95 border border-slate-800 rounded-2xl p-3 shadow-2xl z-50 text-xs w-48 backdrop-blur-sm flex flex-col gap-2 transition-all"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="border-b border-slate-800 pb-1.5">
            <span className="text-slate-400 uppercase font-semibold text-[9px] tracking-wider">
              ExoPlayer Options
            </span>
          </div>

          {/* Speed settings trigger */}
          <button
            onClick={() => setShowSpeedSelector(!showSpeedSelector)}
            className="flex items-center justify-between py-1.5 px-2 hover:bg-white/5 rounded-lg text-slate-200 text-left cursor-pointer"
          >
            <span>Speed</span>
            <span className="text-sky-400 font-bold font-mono">{playbackSpeed}x</span>
          </button>

          {showSpeedSelector && (
            <div className="pl-2 border-l border-slate-800 flex flex-col gap-1">
              {[0.5, 0.75, 1.0, 1.25, 1.5, 2.0].map((s) => (
                <button
                  key={s}
                  onClick={() => changeSpeed(s)}
                  className="flex items-center justify-between py-1 px-1.5 hover:bg-white/5 rounded text-left text-slate-300 text-[11px] cursor-pointer"
                >
                  <span className={playbackSpeed === s ? 'text-sky-400 font-bold' : ''}>
                    {s}x
                  </span>
                  {playbackSpeed === s && <Check size={10} className="text-sky-400" />}
                </button>
              ))}
            </div>
          )}

          {/* Subtitles SRT Upload */}
          <label className="flex items-center justify-between py-1.5 px-2 hover:bg-white/5 rounded-lg text-slate-200 text-left cursor-pointer">
            <span>Load SRT SRT</span>
            <input
              type="file"
              accept=".srt"
              onChange={handleSRTUpload}
              className="hidden"
            />
            <span className="text-[9px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400 font-bold">
              FILE
            </span>
          </label>

          {/* Detail Dialog trigger */}
          <button
            onClick={() => {
              onShowDetails(video);
              setShowSettings(false);
            }}
            className="flex items-center gap-2 py-1.5 px-2 hover:bg-white/5 rounded-lg text-slate-200 text-left cursor-pointer"
          >
            <Info size={12} className="text-slate-400" />
            <span>File Details</span>
          </button>

          <button
            onClick={() => {
              setShowSettings(false);
              setShowSpeedSelector(false);
            }}
            className="mt-1.5 border-t border-slate-900 pt-1.5 text-center text-[10px] text-rose-400 font-bold tracking-wider hover:text-rose-300"
          >
            Close Settings
          </button>
        </div>
      )}

      {/* Lock Button (Bottom left margin when controls shown) */}
      {showControls && !isLocked && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsLocked(true);
            setShowControls(false);
          }}
          className="absolute left-4 bottom-16 z-40 bg-black/60 border border-neutral-800 p-2.5 rounded-full hover:bg-black/80 text-sky-400 hover:scale-105 active:scale-95 transition-all cursor-pointer"
          title="Lock Screen"
        >
          <Lock size={18} />
        </button>
      )}

      {/* Bottom Controls Panel (Timeline / seek and media triggers) */}
      {showControls && !isLocked && (
        <div
          className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 to-transparent flex flex-col gap-2.5 z-40"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Custom Media Timeline Track */}
          <div className="flex items-center gap-2.5 text-[10px] font-semibold text-slate-300">
            <span className="font-mono">{formatDuration(currentTime)}</span>
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.1}
              value={currentTime}
              onChange={handleSliderSeek}
              className="flex-1 accent-sky-400 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer hover:h-1.5 transition-all"
            />
            <span className="font-mono">{formatDuration(duration)}</span>
          </div>

          {/* Core Player Action Row */}
          <div className="flex items-center justify-between pb-1">
            <div className="flex items-center gap-1.5">
              {/* Mute Button */}
              <button
                onClick={() => {
                  const newVolume = volume === 0 ? 80 : 0;
                  setVolume(newVolume);
                  if (videoRef.current) {
                    videoRef.current.volume = newVolume / 100;
                  }
                }}
                className="p-1.5 rounded-full hover:bg-white/10 text-slate-200 cursor-pointer"
              >
                {volume === 0 ? <VolumeX size={18} className="text-rose-400" /> : <Volume2 size={18} />}
              </button>
              <span className="text-[10px] text-slate-400 font-mono hidden sm:inline">{volume}%</span>
            </div>

            {/* Central Media Triggers */}
            <div className="flex items-center gap-5">
              <button
                onClick={(e) => seekRelative(-10, e)}
                className="p-2 rounded-full hover:bg-white/10 cursor-pointer text-slate-200 active:scale-90 transition-transform"
                title="10 seconds backward"
              >
                <RotateCcw size={18} />
              </button>

              <button
                onClick={(e) => togglePlay(e)}
                className="bg-sky-500 text-white p-3 rounded-full hover:bg-sky-600 shadow-lg active:scale-95 transition-all cursor-pointer flex items-center justify-center"
                title={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? <Pause size={20} fill="white" /> : <Play size={20} fill="white" className="ml-0.5" />}
              </button>

              <button
                onClick={(e) => seekRelative(10, e)}
                className="p-2 rounded-full hover:bg-white/10 cursor-pointer text-slate-200 active:scale-90 transition-transform"
                title="10 seconds forward"
              >
                <RotateCw size={18} />
              </button>
            </div>

            {/* Right side actions - Details & next video */}
            <div className="flex items-center gap-1">
              {nextVideo && (
                <button
                  onClick={nextVideo}
                  className="p-1.5 rounded-full hover:bg-white/10 text-slate-200 cursor-pointer"
                  title="Next Video"
                >
                  <SkipForward size={16} />
                </button>
              )}
              <button
                onClick={() => onShowDetails(video)}
                className="p-1.5 rounded-full hover:bg-white/10 text-slate-200 cursor-pointer"
                title="Video Info"
              >
                <Info size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
