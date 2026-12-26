import type { CapacitorConfig } from '@capacitor/cli';

const DEFAULT_SERVER_URL = 'https://smart-vocabulary5.ai.studio';
const remoteServerUrl = (process.env.CAPACITOR_SERVER_URL || DEFAULT_SERVER_URL)
  .trim()
  .replace(/\/+$/, '');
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
    StatusBar: {
      overlaysWebView: false,
      style: 'LIGHT',
      backgroundColor: '#FFFFFF',
    },
  },
};

export default config;
