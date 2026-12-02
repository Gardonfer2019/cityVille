import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.cityvillereborn.game',
  appName: 'CityVille Reborn',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
