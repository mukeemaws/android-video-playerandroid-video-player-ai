import React, { useState, useMemo, useRef } from 'react';
import {
  Play, Plus, Heart, History, Trash2, Edit2, Share2, Info, Search, Grid, List,
  ChevronDown, Check, MoreVertical, X, Folder, Settings, ArrowUpDown, Filter,
  UploadCloud, Sun, Moon, Palette, FolderOpen, Film, ListMusic
} from 'lucide-react';
import { VideoItem, Playlist, SortField, SortOrder, FilterOptions, ThemeConfig } from '../types';
import { formatDuration, formatFileSize, formatDate, extractVideoMetadata } from '../utils';
import { getThemeColors } from '../theme';

interface VideoLibraryProps {
  videos: VideoItem[];
  playlists: Playlist[];
  history: { videoId: string; lastPlayed: string; position: number }[];
  onPlayVideo: (video: VideoItem) => void;
  onAddVideo: (newVideo: VideoItem) => void;
  onDeleteVideo: (id: string) => void;
  onRenameVideo: (id: string, newName: string) => void;
  onToggleFavorite: (id: string) => void;
  onAddPlaylist: (name: string) => void;
  onAddVideoToPlaylist: (playlistId: string, videoId: string) => void;
  onRemoveVideoFromPlaylist: (playlistId: string, videoId: string) => void;
  onClearHistory: () => void;
  onShowDetails: (video: VideoItem) => void;
  onShareVideo: (video: VideoItem) => void;
  themeConfig: ThemeConfig;
  onChangeTheme: (config: ThemeConfig) => void;
}

type TabType = 'all' | 'folders' | 'playlists' | 'favorites' | 'history';

export default function VideoLibrary({
  videos,
  playlists,
  history,
  onPlayVideo,
  onAddVideo,
  onDeleteVideo,
  onRenameVideo,
  onToggleFavorite,
  onAddPlaylist,
  onAddVideoToPlaylist,
  onRemoveVideoFromPlaylist,
  onClearHistory,
  onShowDetails,
  onShareVideo,
  themeConfig,
  onChangeTheme,
}: VideoLibraryProps) {
  const colors = getThemeColors(themeConfig);

  // Layout states
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  // Searching & Sorting states
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('dateAdded');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [showSortMenu, setShowSortMenu] = useState(false);

  // Filter states
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [durationFilter, setDurationFilter] = useState<'all' | 'short' | 'medium' | 'long'>('all');
  const [showFilters, setShowFilters] = useState(false);

  // Dialog & sheets state
  const [activeOverflowVideo, setActiveOverflowVideo] = useState<VideoItem | null>(null);
  const [renameTargetVideo, setRenameTargetVideo] = useState<VideoItem | null>(null);
  const [newNameInput, setNewNameInput] = useState('');
  const [playlistTargetVideo, setPlaylistTargetVideo] = useState<VideoItem | null>(null);
  const [showNewPlaylistDialog, setShowNewPlaylistDialog] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [activeSelectedPlaylist, setActiveSelectedPlaylist] = useState<Playlist | null>(null);
  const [showThemeSelector, setShowThemeSelector] = useState(false);

  // File picker simulation
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isScanning, setIsScanning] = useState(false);

  // List unique folders
  const folders = useMemo(() => {
    const map = new Map<string, number>();
    videos.forEach((v) => {
      map.set(v.folder, (map.get(v.folder) || 0) + 1);
    });
    return Array.from(map.entries()).map(([path, count]) => ({
      name: path.split('/').pop() || path,
      path,
      videoCount: count,
    }));
  }, [videos]);

  // Compute filtered & sorted lists
  const processedVideos = useMemo(() => {
    let result = [...videos];

    // Search query matching filename or folder
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (v) => v.name.toLowerCase().includes(q) || v.folder.toLowerCase().includes(q)
      );
    }

    // Tab category specific filters
    if (activeTab === 'favorites') {
      result = result.filter((v) => v.isFavorite);
    } else if (activeTab === 'history') {
      const historyIds = history.map((h) => h.videoId);
      result = result.filter((v) => historyIds.includes(v.id));
      // Sort history items strictly by play order
      result.sort((a, b) => {
        const indexA = history.findIndex((h) => h.videoId === a.id);
        const indexB = history.findIndex((h) => h.videoId === b.id);
        return indexA - indexB;
      });
      return result; // Skip standard sort logic
    }

    // Folder selection filter
    if (selectedFolder) {
      result = result.filter((v) => v.folder === selectedFolder);
    }

    // Video duration bounds
    if (durationFilter === 'short') {
      result = result.filter((v) => v.duration < 30);
    } else if (durationFilter === 'medium') {
      result = result.filter((v) => v.duration >= 30 && v.duration <= 300);
    } else if (durationFilter === 'long') {
      result = result.filter((v) => v.duration > 300);
    }

    // Sorting
    result.sort((a, b) => {
      let comparison = 0;
      if (sortField === 'name') {
        comparison = a.name.localeCompare(b.name);
      } else if (sortField === 'dateAdded') {
        comparison = new Date(a.dateAdded).getTime() - new Date(b.dateAdded).getTime();
      } else if (sortField === 'size') {
        comparison = a.size - b.size;
      } else if (sortField === 'duration') {
        comparison = a.duration - b.duration;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [videos, activeTab, selectedFolder, durationFilter, searchQuery, sortField, sortOrder, history]);

  // Handle local file picking & mock scanning
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsScanning(true);
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const meta = await extractVideoMetadata(file);
        
        // Pick a realistic random folder path
        const foldersList = ['/sdcard/Movies', '/sdcard/Download', '/sdcard/DCIM/Camera'];
        const chosenFolder = foldersList[Math.floor(Math.random() * foldersList.length)];

        const newVideo: VideoItem = {
          id: `local_vid_${Date.now()}_${i}`,
          name: file.name.substring(0, file.name.lastIndexOf('.')) || file.name,
          url: URL.createObjectURL(file), // Generate local source blobs
          duration: Math.round(meta.duration) || 15,
          size: file.size,
          dateAdded: new Date().toISOString(),
          resolution: meta.resolution === '0x0' || meta.resolution === 'Unknown' ? '1280x720' : meta.resolution,
          folder: chosenFolder,
          thumbnailUrl: meta.thumbnailUrl || undefined,
          isFavorite: false,
          playbackPosition: 0,
          codec: 'H.264 / AAC',
          bitrate: '3.8 Mbps'
        };

        onAddVideo(newVideo);
      } catch (err) {
        console.error('Error scanning file:', err);
      }
    }
    setIsScanning(false);
  };

  const startRenameFlow = (video: VideoItem) => {
    setRenameTargetVideo(video);
    setNewNameInput(video.name);
    setActiveOverflowVideo(null);
  };

  const confirmRename = () => {
    if (renameTargetVideo && newNameInput.trim()) {
      onRenameVideo(renameTargetVideo.id, newNameInput.trim());
      setRenameTargetVideo(null);
    }
  };

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const handlePlaylistClick = (playlist: Playlist) => {
    setActiveSelectedPlaylist(playlist);
  };

  const handleCreatePlaylist = () => {
    if (newPlaylistName.trim()) {
      onAddPlaylist(newPlaylistName.trim());
      setNewPlaylistName('');
      setShowNewPlaylistDialog(false);
    }
  };

  const toggleThemeMode = () => {
    onChangeTheme({
      ...themeConfig,
      mode: themeConfig.mode === 'light' ? 'dark' : 'light',
    });
  };

  const selectColorPalette = (palette: ThemeConfig['colorPalette']) => {
    onChangeTheme({
      ...themeConfig,
      colorPalette: palette,
    });
  };

  return (
    <div className={`flex-1 flex flex-col h-full overflow-hidden ${colors.background} transition-colors duration-300 relative`}>
      
      {/* Search Header Bar */}
      <div className={`p-4 flex flex-col gap-3 border-b ${colors.border}`}>
        <div className="flex items-center justify-between gap-3">
          {/* Simulated App Logo and Name */}
          <div className="flex items-center gap-2">
            <div className={`${colors.accent} p-1.5 rounded-xl flex items-center justify-center shadow-md`}>
              <Film size={18} />
            </div>
            <div>
              <h1 className={`text-sm font-bold tracking-tight ${themeConfig.colorPalette === 'immersive-ui' ? 'text-gradient' : 'text-slate-100'}`}>VPlay Media</h1>
              <p className="text-[9px] text-slate-400 font-medium uppercase tracking-wider">Android 14 Media3</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Theme mode Toggler */}
            <button
              onClick={toggleThemeMode}
              className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer text-slate-500 dark:text-slate-400"
              title="Toggle Light/Dark Theme"
            >
              {themeConfig.mode === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>

            {/* Dynamic Palette Trigger */}
            <button
              onClick={() => setShowThemeSelector(!showThemeSelector)}
              className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer text-slate-500 dark:text-slate-400"
              title="Material 3 Themes"
            >
              <Palette size={16} />
            </button>
          </div>
        </div>

        {/* Search Field & Sort/Filter buttons */}
        <div className="flex items-center gap-2">
          <div className={`flex-1 flex items-center gap-2 bg-slate-100 dark:bg-slate-900 rounded-full px-3.5 py-1.5 border border-transparent ${themeConfig.colorPalette === 'immersive-ui' ? 'focus-within:border-indigo-500/50' : 'focus-within:border-sky-500/50'} transition-all`}>
            <Search size={14} className="text-slate-400" />
            <input
              type="text"
              placeholder="Search local videos, folders..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent text-xs w-full focus:outline-none placeholder:text-slate-400"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="text-slate-400 hover:text-slate-600">
                <X size={12} />
              </button>
            )}
          </div>

          <button
            onClick={() => setShowSortMenu(!showSortMenu)}
            className={`p-2 rounded-full border ${colors.border} bg-slate-100/50 dark:bg-[#13141c]/50 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer text-slate-600 dark:text-slate-300`}
            title="Sort Options"
          >
            <ArrowUpDown size={14} />
          </button>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`p-2 rounded-full border ${colors.border} ${
              durationFilter !== 'all' || selectedFolder ? `${colors.accent} border-transparent` : 'bg-slate-100/50 dark:bg-[#13141c]/50 text-slate-600 dark:text-slate-300'
            } hover:opacity-90 transition-all cursor-pointer`}
            title="Filters"
          >
            <Filter size={14} />
          </button>
        </div>
      </div>

      {/* Theme Selector Drawer */}
      {showThemeSelector && (
        <div className="absolute top-28 left-4 right-4 bg-slate-900/95 border border-slate-800/80 rounded-2xl p-3.5 shadow-2xl z-50 text-xs backdrop-blur-md flex flex-col gap-2.5">
          <div className="flex justify-between items-center pb-1 border-b border-slate-800">
            <span className="font-bold text-slate-200 flex items-center gap-1.5">
              <Palette size={13} className="text-sky-400" />
              Dynamic Color Palettes
            </span>
            <button onClick={() => setShowThemeSelector(false)} className="text-slate-400">
              <X size={14} />
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2.5 pt-1">
            {[
              { id: 'immersive-ui', name: 'Immersive', color: 'bg-indigo-600' },
              { id: 'dynamic-blue', name: 'Blue', color: 'bg-sky-500' },
              { id: 'dynamic-green', name: 'Emerald', color: 'bg-emerald-500' },
              { id: 'dynamic-orange', name: 'Amber', color: 'bg-orange-500' },
              { id: 'dynamic-lavender', name: 'Lavender', color: 'bg-purple-500' },
              { id: 'dynamic-charcoal', name: 'Dark', color: 'bg-neutral-700' },
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  selectColorPalette(p.id as ThemeConfig['colorPalette']);
                  setShowThemeSelector(false);
                }}
                className={`flex flex-col items-center gap-1 p-1 rounded-xl hover:bg-white/5 transition-all cursor-pointer ${
                  themeConfig.colorPalette === p.id ? 'bg-white/10 ring-1 ring-indigo-500/60' : ''
                }`}
              >
                <div className={`w-8 h-8 rounded-full ${p.color} shadow-md`} />
                <span className="text-[9px] text-slate-300 font-medium">{p.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Sort Menu Drawer */}
      {showSortMenu && (
        <div className="absolute top-28 right-4 bg-slate-900/95 border border-slate-800 rounded-2xl p-3 shadow-2xl z-50 text-xs w-44 backdrop-blur-md flex flex-col gap-1.5">
          <div className="flex justify-between items-center border-b border-slate-800 pb-1.5 mb-1">
            <span className="font-bold text-slate-300 uppercase text-[9px] tracking-wider">Sort List</span>
            <button onClick={() => setShowSortMenu(false)} className="text-slate-400">
              <X size={12} />
            </button>
          </div>
          {[
            { field: 'name', label: 'File Name' },
            { field: 'dateAdded', label: 'Date Scanned' },
            { field: 'size', label: 'File Size' },
            { field: 'duration', label: 'Video Duration' },
          ].map((item) => (
            <button
              key={item.field}
              onClick={() => {
                toggleSort(item.field as SortField);
                setShowSortMenu(false);
              }}
              className="flex items-center justify-between py-1.5 px-2 hover:bg-white/5 rounded-lg text-slate-200 text-left cursor-pointer"
            >
              <span>{item.label}</span>
              {sortField === item.field && (
                <span className="text-[9px] font-bold text-sky-400 uppercase">
                  {sortOrder === 'asc' ? '▲ ASC' : '▼ DESC'}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Dynamic Filter drawer */}
      {showFilters && (
        <div className="absolute top-28 left-4 right-4 bg-slate-900/95 border border-slate-800 rounded-2xl p-3.5 shadow-2xl z-50 text-xs backdrop-blur-md flex flex-col gap-2.5">
          <div className="flex justify-between items-center pb-1.5 border-b border-slate-800">
            <span className="font-bold text-slate-200 flex items-center gap-1.5">
              <Filter size={13} />
              Filter Media
            </span>
            <button onClick={() => setShowFilters(false)} className="text-slate-400">
              <X size={14} />
            </button>
          </div>

          {/* Folder filter */}
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Storage Folder</span>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              <button
                onClick={() => setSelectedFolder(null)}
                className={`px-2.5 py-1 rounded-full text-[10px] ${
                  !selectedFolder ? 'bg-sky-500 text-white' : 'bg-slate-800 text-slate-300'
                } font-semibold`}
              >
                All Folders
              </button>
              {folders.map((f) => (
                <button
                  key={f.path}
                  onClick={() => setSelectedFolder(f.path)}
                  className={`px-2.5 py-1 rounded-full text-[10px] ${
                    selectedFolder === f.path ? 'bg-sky-500 text-white' : 'bg-slate-800 text-slate-300'
                  } font-semibold`}
                >
                  {f.name} ({f.videoCount})
                </button>
              ))}
            </div>
          </div>

          {/* Duration filter */}
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Video Duration</span>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {[
                { id: 'all', label: 'Any Duration' },
                { id: 'short', label: 'Short (< 30s)' },
                { id: 'medium', label: 'Medium (30s - 5m)' },
                { id: 'long', label: 'Long (> 5m)' },
              ].map((d) => (
                <button
                  key={d.id}
                  onClick={() => setDurationFilter(d.id as any)}
                  className={`px-2.5 py-1 rounded-full text-[10px] ${
                    durationFilter === d.id ? 'bg-sky-500 text-white' : 'bg-slate-800 text-slate-300'
                  } font-semibold`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-1 border-t border-slate-800">
            <button
              onClick={() => {
                setSelectedFolder(null);
                setDurationFilter('all');
                setShowFilters(false);
              }}
              className="text-[10px] text-slate-400 hover:text-slate-200 mr-4 font-bold"
            >
              Reset
            </button>
            <button
              onClick={() => setShowFilters(false)}
              className="bg-sky-500 text-white text-[10px] px-3.5 py-1.5 rounded-xl font-bold hover:bg-sky-600"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}

      {/* Main content viewport */}
      <div className="flex-1 overflow-y-auto px-4 py-2">
        {activeTab === 'folders' ? (
          /* Folders tab view */
          <div className="flex flex-col gap-2 mt-2">
            {folders.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-center gap-2">
                <Folder size={40} className="text-slate-400" />
                <span className="text-xs font-bold text-slate-400">No storage folders scanned yet</span>
              </div>
            ) : (
              folders.map((f) => (
                <button
                  key={f.path}
                  onClick={() => {
                    setSelectedFolder(f.path);
                    setActiveTab('all');
                  }}
                  className={`flex items-center justify-between p-3.5 rounded-2xl ${colors.card} text-left cursor-pointer hover:bg-slate-200/50 dark:hover:bg-white/5`}
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-amber-500/20 text-amber-500 p-2.5 rounded-xl">
                      <FolderOpen size={18} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-100">{f.name}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{f.path}</span>
                    </div>
                  </div>
                  <span className="text-[11px] bg-slate-200 dark:bg-slate-800 px-2.5 py-1 rounded-full font-mono font-bold">
                    {f.videoCount} {f.videoCount === 1 ? 'video' : 'videos'}
                  </span>
                </button>
              ))
            )}
          </div>
        ) : activeTab === 'playlists' && !activeSelectedPlaylist ? (
          /* Playlists list view */
          <div className="flex flex-col gap-2 mt-2">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">My Playlists</span>
              <button
                onClick={() => setShowNewPlaylistDialog(true)}
                className={`flex items-center gap-1 text-[11px] font-bold ${themeConfig.colorPalette === 'immersive-ui' ? 'text-indigo-400 hover:text-indigo-300 bg-indigo-500/10' : 'text-sky-500 hover:text-sky-600 bg-sky-500/10'} px-2.5 py-1 rounded-lg`}
              >
                <Plus size={10} /> Create New
              </button>
            </div>

            {playlists.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-center gap-2">
                <ListMusic size={40} className="text-slate-400" />
                <span className="text-xs font-bold text-slate-400">No playlists created yet</span>
              </div>
            ) : (
              playlists.map((pl) => (
                <button
                  key={pl.id}
                  onClick={() => handlePlaylistClick(pl)}
                  className={`flex items-center justify-between p-3.5 rounded-2xl ${colors.card} text-left cursor-pointer hover:bg-slate-200/50 dark:hover:bg-white/5`}
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-indigo-500/20 text-indigo-500 p-2.5 rounded-xl">
                      <ListMusic size={18} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-100">{pl.name}</span>
                      <span className="text-[10px] text-slate-400">{formatDate(pl.dateCreated)}</span>
                    </div>
                  </div>
                  <span className="text-[11px] bg-indigo-500/10 text-indigo-500 px-2.5 py-1 rounded-full font-bold">
                    {pl.videoIds.length} tracks
                  </span>
                </button>
              ))
            )}
          </div>
        ) : activeTab === 'playlists' && activeSelectedPlaylist ? (
          /* Inside a chosen Playlist view */
          <div className="flex flex-col gap-2 mt-2">
            <div className="flex items-center justify-between mb-2">
              <button
                onClick={() => setActiveSelectedPlaylist(null)}
                className={`text-[11px] ${colors.primary} font-bold hover:underline`}
              >
                &larr; Back to Playlists
              </button>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wide">
                Playlist: <strong className={colors.primary}>{activeSelectedPlaylist.name}</strong>
              </span>
            </div>

            {activeSelectedPlaylist.videoIds.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-center gap-2 bg-slate-100/50 dark:bg-slate-900/20 rounded-2xl">
                <Film size={24} className="text-slate-400" />
                <span className="text-xs font-bold text-slate-400">Playlist is empty</span>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {videos
                  .filter((v) => activeSelectedPlaylist.videoIds.includes(v.id))
                  .map((v) => (
                    <div
                      key={v.id}
                      className="flex items-center justify-between bg-slate-100/40 dark:bg-slate-900/40 p-2 rounded-xl"
                    >
                      <button
                        onClick={() => onPlayVideo(v)}
                        className="flex-1 flex items-center gap-2.5 text-left"
                      >
                        <div className="w-14 h-9 bg-neutral-800 rounded-lg overflow-hidden flex-shrink-0 relative">
                          {v.thumbnailUrl ? (
                            <img src={v.thumbnailUrl} className="w-full h-full object-cover" alt="" referrerPolicy="no-referrer" />
                          ) : (
                            <div className="w-full h-full bg-slate-800 flex items-center justify-center">
                              <Film size={14} className="text-slate-500" />
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col truncate max-w-[140px]">
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">{v.name}</span>
                          <span className="text-[9px] text-slate-400">{formatDuration(v.duration)}</span>
                        </div>
                      </button>
                      <button
                        onClick={() => onRemoveVideoFromPlaylist(activeSelectedPlaylist.id, v.id)}
                        className="p-1.5 text-rose-500 hover:bg-rose-500/15 rounded-lg"
                        title="Remove from Playlist"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </div>
        ) : (
          /* Standard Video Library listing (Grid or List format) */
          <div>
            <div className="flex items-center justify-between mb-2 select-none">
              <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">
                {selectedFolder ? `Folder: ${selectedFolder.split('/').pop()}` : `${activeTab === 'all' ? 'All Scanned Videos' : 'Scanned Favorites'}`} ({processedVideos.length})
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-1 rounded-md ${viewMode === 'grid' ? 'bg-sky-500/15 text-sky-500' : 'text-slate-400'}`}
                >
                  <Grid size={13} />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1 rounded-md ${viewMode === 'list' ? 'bg-sky-500/15 text-sky-500' : 'text-slate-400'}`}
                >
                  <List size={13} />
                </button>
              </div>
            </div>

            {processedVideos.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-12 text-center gap-2">
                <Film size={44} className="text-slate-400 animate-pulse" />
                <span className="text-xs font-bold text-slate-400">No scanned videos match search/filters</span>
                <p className="text-[10px] text-slate-500">
                  Try clicking <strong className="text-slate-400">"+"</strong> at bottom to add video files!
                </p>
              </div>
            ) : viewMode === 'grid' ? (
              /* Grid Layout Mode */
              <div className="grid grid-cols-2 gap-3 mt-1 pb-16">
                {processedVideos.map((v) => (
                  <div
                    key={v.id}
                    className={`flex flex-col rounded-2xl overflow-hidden ${colors.card} hover:scale-[1.02] active:scale-[0.99] transition-all cursor-pointer relative group/item`}
                    onClick={() => onPlayVideo(v)}
                  >
                    {/* Thumbnail banner */}
                    <div className="w-full aspect-[16/10] bg-zinc-950 relative overflow-hidden flex-shrink-0">
                      {v.thumbnailUrl ? (
                        <img src={v.thumbnailUrl} className="w-full h-full object-cover" alt={v.name} referrerPolicy="no-referrer" />
                      ) : (
                        <div className="w-full h-full bg-slate-800 flex flex-col items-center justify-center p-2 text-center text-[10px] text-slate-500">
                           <Film size={20} className="text-slate-600 mb-1" />
                          <span className="truncate max-w-full font-mono text-[8px]">{v.resolution}</span>
                        </div>
                      )}
                      
                      {/* Floating Duration pill */}
                      <span className="absolute bottom-1.5 right-1.5 bg-black/80 backdrop-blur-xs text-[9px] font-mono font-bold text-slate-100 px-1.5 py-0.5 rounded-md">
                        {formatDuration(v.duration)}
                      </span>
 
                      {/* Storage Folder Tag */}
                      <span className={`absolute top-1.5 left-1.5 ${themeConfig.colorPalette === 'immersive-ui' ? 'bg-indigo-600/90' : 'bg-sky-500/90'} text-[8px] font-bold text-white px-1.5 py-0.5 rounded-md max-w-[80px] truncate`}>
                        {v.folder.split('/').pop()}
                      </span>
 
                      {/* Favorite indicators */}
                      {v.isFavorite && (
                        <span className="absolute top-1.5 right-1.5 bg-rose-500/90 text-white p-1 rounded-full">
                          <Heart size={8} fill="white" />
                        </span>
                      )}
 
                      {/* Resume point indicator */}
                      {v.playbackPosition > 5 && (
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-neutral-700">
                          <div
                            className={`h-full ${themeConfig.colorPalette === 'immersive-ui' ? 'bg-indigo-500' : 'bg-sky-400'}`}
                            style={{ width: `${(v.playbackPosition / v.duration) * 100}%` }}
                          />
                        </div>
                      )}
                    </div>

                    {/* Metadata Content area */}
                    <div className="p-2.5 flex flex-col gap-0.5">
                      <div className="flex items-start justify-between gap-1">
                        <span className="text-xs font-bold truncate max-w-[110px] dark:text-slate-100 text-slate-800" title={v.name}>
                          {v.name}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveOverflowVideo(v);
                          }}
                          className="p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 transition-colors"
                        >
                          <MoreVertical size={12} />
                        </button>
                      </div>
                      <div className="flex items-center gap-1.5 text-[9px] text-slate-400 font-mono">
                        <span>{formatFileSize(v.size)}</span>
                        <span>&bull;</span>
                        <span>{v.resolution}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* List Layout Mode */
              <div className="flex flex-col gap-2 pb-16">
                {processedVideos.map((v) => (
                  <div
                    key={v.id}
                    className={`flex items-center gap-3 p-2 ${colors.card} rounded-2xl hover:bg-slate-200/30 dark:hover:bg-white/5 transition-colors cursor-pointer`}
                    onClick={() => onPlayVideo(v)}
                  >
                    <div className="w-16 h-11 bg-zinc-950 rounded-xl overflow-hidden relative flex-shrink-0">
                      {v.thumbnailUrl ? (
                        <img src={v.thumbnailUrl} className="w-full h-full object-cover" alt="" referrerPolicy="no-referrer" />
                      ) : (
                        <div className="w-full h-full bg-slate-800 flex items-center justify-center">
                          <Film size={14} className="text-slate-500" />
                        </div>
                      )}
                      <span className="absolute bottom-1 right-1 bg-black/80 text-[8px] font-bold font-mono px-1 rounded-sm text-white">
                        {formatDuration(v.duration)}
                      </span>
                    </div>

                    <div className="flex-1 flex flex-col min-w-0">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate pr-4">
                        {v.name}
                      </span>
                      <div className="flex items-center gap-1.5 text-[9px] text-slate-400 mt-0.5">
                        <span className="font-mono">{formatFileSize(v.size)}</span>
                        <span>&bull;</span>
                        <span className="bg-slate-200/50 dark:bg-slate-800 px-1.5 py-0.2 rounded font-mono">
                          {v.folder.split('/').pop()}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      {v.isFavorite && <Heart size={10} className="text-rose-500" fill="currentColor" />}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveOverflowVideo(v);
                        }}
                        className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      >
                        <MoreVertical size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Floating Storage Scanner FAB */}
      {activeTab !== 'history' && !activeSelectedPlaylist && (
        <button
          onClick={() => fileInputRef.current?.click()}
          className={`absolute right-5 bottom-5 w-12 h-12 rounded-2xl ${colors.accent} flex items-center justify-center shadow-xl hover:scale-105 active:scale-95 transition-all cursor-pointer z-20`}
          title="Scan storage / Add videos"
        >
          {isScanning ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <Plus size={22} />
          )}
        </button>
      )}

      {/* Real Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="video/*"
        multiple
        className="hidden"
      />

      {/* Video Item Operations Action Drawer / Dialog */}
      {activeOverflowVideo && (
        <div
          className="absolute inset-0 bg-black/60 z-50 flex flex-col justify-end"
          onClick={() => setActiveOverflowVideo(null)}
        >
          <div
            className="bg-slate-900/95 border-t border-slate-800 rounded-t-[28px] p-4 flex flex-col gap-3 backdrop-blur-sm shadow-2xl max-h-[85%] overflow-y-auto animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header info */}
            <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-14 h-9 bg-neutral-800 rounded-xl overflow-hidden relative">
                  {activeOverflowVideo.thumbnailUrl ? (
                    <img src={activeOverflowVideo.thumbnailUrl} className="w-full h-full object-cover" alt="" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-full h-full bg-slate-800 flex items-center justify-center">
                      <Film size={14} className="text-slate-500" />
                    </div>
                  )}
                </div>
                <div className="flex flex-col truncate max-w-[180px]">
                  <span className="text-xs font-bold text-slate-100 truncate">{activeOverflowVideo.name}</span>
                  <span className="text-[9px] text-slate-400 font-mono">{activeOverflowVideo.folder}</span>
                </div>
              </div>
              <button
                onClick={() => setActiveOverflowVideo(null)}
                className="p-1 rounded-full hover:bg-white/10 text-slate-400"
              >
                <X size={16} />
              </button>
            </div>

            {/* Actions list */}
            <div className="grid grid-cols-2 gap-2 pt-1 text-slate-200">
              <button
                onClick={() => {
                  onPlayVideo(activeOverflowVideo);
                  setActiveOverflowVideo(null);
                }}
                className="flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-white/5 text-left text-xs cursor-pointer"
              >
                <Play size={14} className="text-sky-400" />
                <span>Play Movie</span>
              </button>

              <button
                onClick={() => {
                  onToggleFavorite(activeOverflowVideo.id);
                  setActiveOverflowVideo(null);
                }}
                className="flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-white/5 text-left text-xs cursor-pointer"
              >
                <Heart size={14} className={activeOverflowVideo.isFavorite ? "text-rose-500 fill-rose-500" : "text-rose-400"} />
                <span>{activeOverflowVideo.isFavorite ? 'Unfavorite' : 'Favorite'}</span>
              </button>

              <button
                onClick={() => startRenameFlow(activeOverflowVideo)}
                className="flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-white/5 text-left text-xs cursor-pointer"
              >
                <Edit2 size={13} className="text-amber-400" />
                <span>Rename File</span>
              </button>

              <button
                onClick={() => {
                  setPlaylistTargetVideo(activeOverflowVideo);
                  setActiveOverflowVideo(null);
                }}
                className="flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-white/5 text-left text-xs cursor-pointer"
              >
                <ListMusic size={14} className="text-indigo-400" />
                <span>Add to Playlist</span>
              </button>

              <button
                onClick={() => {
                  onShowDetails(activeOverflowVideo);
                  setActiveOverflowVideo(null);
                }}
                className="flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-white/5 text-left text-xs cursor-pointer"
              >
                <Info size={14} className="text-slate-400" />
                <span>Details & Properties</span>
              </button>

              <button
                onClick={() => {
                  onShareVideo(activeOverflowVideo);
                  setActiveOverflowVideo(null);
                }}
                className="flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-white/5 text-left text-xs cursor-pointer"
              >
                <Share2 size={13} className="text-emerald-400" />
                <span>Share Video</span>
              </button>

              <button
                onClick={() => {
                  if (confirm('Are you sure you want to delete this scanned video from this device app list?')) {
                    onDeleteVideo(activeOverflowVideo.id);
                  }
                  setActiveOverflowVideo(null);
                }}
                className="flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-white/5 text-rose-400 text-left text-xs col-span-2 border-t border-slate-800 mt-1.5 cursor-pointer"
              >
                <Trash2 size={14} />
                <span>Delete Media Scanned Reference</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rename Dialog Modal */}
      {renameTargetVideo && (
        <div className="absolute inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 w-full max-w-[280px] text-xs shadow-2xl">
            <span className="font-bold text-slate-100 text-sm block mb-1">Rename Video File</span>
            <span className="text-slate-400 block mb-3">Changes filename inside simulator storage database.</span>
            <input
              type="text"
              value={newNameInput}
              onChange={(e) => setNewNameInput(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-sky-500 mb-4 text-xs font-semibold"
            />
            <div className="flex justify-end gap-2.5">
              <button
                onClick={() => setRenameTargetVideo(null)}
                className="px-3.5 py-1.5 rounded-xl bg-slate-800 text-slate-300 font-bold"
              >
                Cancel
              </button>
              <button
                onClick={confirmRename}
                className="px-3.5 py-1.5 rounded-xl bg-sky-500 text-white font-bold"
              >
                Rename
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add To Playlist Selector Dialog */}
      {playlistTargetVideo && (
        <div
          className="absolute inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
          onClick={() => setPlaylistTargetVideo(null)}
        >
          <div
            className="bg-slate-900 border border-slate-800 rounded-3xl p-4 w-full max-w-[290px] text-xs shadow-2xl flex flex-col gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <span className="font-bold text-slate-100 text-sm block">Add to Playlist</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Select playlist to attach video:</span>
            </div>

            <div className="max-h-36 overflow-y-auto flex flex-col gap-1 pr-1">
              {playlists.length === 0 ? (
                <span className="text-[11px] text-slate-500 text-center py-4">No active playlists. Create one below!</span>
              ) : (
                playlists.map((pl) => {
                  const alreadyIn = pl.videoIds.includes(playlistTargetVideo.id);
                  return (
                    <button
                      key={pl.id}
                      onClick={() => {
                        if (alreadyIn) {
                          onRemoveVideoFromPlaylist(pl.id, playlistTargetVideo.id);
                        } else {
                          onAddVideoToPlaylist(pl.id, playlistTargetVideo.id);
                        }
                      }}
                      className="flex items-center justify-between p-2 hover:bg-white/5 rounded-xl text-left cursor-pointer"
                    >
                      <span className="font-semibold text-slate-200">{pl.name}</span>
                      <div className={`w-4 h-4 rounded-md border flex items-center justify-center transition-colors ${
                        alreadyIn ? 'bg-indigo-500 border-indigo-500' : 'border-slate-700'
                      }`}>
                        {alreadyIn && <Check size={10} className="text-white" />}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div className="border-t border-slate-800 pt-3 flex flex-col gap-2">
              <button
                onClick={() => {
                  setShowNewPlaylistDialog(true);
                  // Preserve target
                }}
                className="text-indigo-400 font-bold hover:underline text-left text-[11px]"
              >
                + Create new playlist
              </button>
              <div className="flex justify-end gap-2.5">
                <button
                  onClick={() => setPlaylistTargetVideo(null)}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-800 text-slate-300 font-bold"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create New Playlist Dialog Modal */}
      {showNewPlaylistDialog && (
        <div className="absolute inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 w-full max-w-[280px] text-xs shadow-2xl">
            <span className="font-bold text-slate-100 text-sm block mb-1">New Playlist</span>
            <span className="text-slate-400 block mb-3">Provide playlist label:</span>
            <input
              type="text"
              placeholder="E.g. Action Movies"
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-sky-500 mb-4 text-xs font-semibold"
            />
            <div className="flex justify-end gap-2.5">
              <button
                onClick={() => setShowNewPlaylistDialog(false)}
                className="px-3.5 py-1.5 rounded-xl bg-slate-800 text-slate-300 font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleCreatePlaylist}
                className="px-3.5 py-1.5 rounded-xl bg-sky-500 text-white font-bold"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Material 3 Navigation Tab Bar */}
      <div className={`absolute bottom-0 left-0 right-0 h-14 ${colors.navBar} flex items-center justify-around px-2 py-1 select-none z-10`}>
        {[
          { tab: 'all', icon: Film, label: 'All Videos' },
          { tab: 'folders', icon: Folder, label: 'Folders' },
          { tab: 'playlists', icon: ListMusic, label: 'Playlists' },
          { tab: 'favorites', icon: Heart, label: 'Favorites' },
          { tab: 'history', icon: History, label: 'History' },
        ].map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.tab;
          return (
            <button
              key={item.tab}
              onClick={() => {
                setActiveTab(item.tab as TabType);
                setSelectedFolder(null); // Clear folder selection when shifting tabs
                setActiveSelectedPlaylist(null);
              }}
              className="flex flex-col items-center justify-center gap-1 py-1.5 px-3 rounded-full hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
            >
              <div className={`p-1 rounded-full transition-colors ${
                isActive ? `${colors.primary} font-bold` : 'text-slate-400'
              }`}>
                <Icon size={16} fill={isActive && item.tab === 'favorites' ? 'currentColor' : 'none'} />
              </div>
              <span className={`text-[9px] font-bold tracking-tight transition-colors ${
                isActive ? colors.primary : 'text-slate-400'
              }`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
