import type { CapacitorConfig } from '@capacitor/cli';

const remoteServerUrl = (process.env.CAPACITOR_SERVER_URL || '').trim();
const hasValidRemoteUrl =
  remoteServerUrl.startsWith('https://') || remoteServerUrl.startsWith('http://');

const config: CapacitorConfig = {
  appId: 'com.smartvocab.app',
  appName: 'المفردات الذكية',
  webDir: 'dist',
  ...(hasValidRemoteUrl
    ? {
        server: {
          url: remoteServerUrl,
          cleartext: remoteServerUrl.startsWith('http://'),
          androidScheme: 'https',
        },
      }
    : {
        server: {
          androidScheme: 'https',
        },
      }),
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    LocalNotifications: {
      iconColor: '#2563EB',
    },
  },
};

export default config;
