export function formatDuration(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '00:00';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  const formatNum = (num: number) => num.toString().padStart(2, '0');

  if (hrs > 0) {
    return `${hrs}:${formatNum(mins)}:${formatNum(secs)}`;
  }
  return `${formatNum(mins)}:${formatNum(secs)}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

export function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return 'Unknown date';
  }
}

/**
 * Creates a canvas-drawn video thumbnail for local files
 */
export function extractVideoMetadata(file: File): Promise<{
  duration: number;
  resolution: string;
  thumbnailUrl: string;
}> {
  return new Promise((resolve) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;

    const fileUrl = URL.createObjectURL(file);
    video.src = fileUrl;

    video.onloadedmetadata = () => {
      // Seek to 1 second or half duration
      const seekTime = Math.min(1.5, video.duration / 2);
      video.currentTime = seekTime;
    };

    video.onseeked = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth > 0 ? Math.min(video.videoWidth, 480) : 320;
        canvas.height = video.videoHeight > 0 ? (canvas.width / (video.videoWidth / video.videoHeight)) : 180;
        
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const thumbnailUrl = canvas.toDataURL('image/jpeg', 0.7);
          
          resolve({
            duration: video.duration || 0,
            resolution: `${video.videoWidth}x${video.videoHeight}`,
            thumbnailUrl
          });
        } else {
          resolve({
            duration: video.duration || 0,
            resolution: `${video.videoWidth}x${video.videoHeight}`,
            thumbnailUrl: ''
          });
        }
      } catch {
        resolve({
          duration: video.duration || 0,
          resolution: `${video.videoWidth}x${video.videoHeight}`,
          thumbnailUrl: ''
        });
      } finally {
        URL.revokeObjectURL(fileUrl);
      }
    };

    video.onerror = () => {
      resolve({
        duration: 0,
        resolution: 'Unknown',
        thumbnailUrl: ''
      });
      URL.revokeObjectURL(fileUrl);
    };
  });
}
