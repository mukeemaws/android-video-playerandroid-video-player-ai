import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.mmohd.videoplayer',
  appName: 'Video Player Simulator',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
