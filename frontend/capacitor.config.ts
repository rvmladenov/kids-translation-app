import type { CapacitorConfig } from '@capacitor/cli';

// Set CAP_DEV=1 when syncing a build that talks to a plain-http backend on your PC
// (e.g. http://10.0.2.2:3000 from the emulator). Leave it unset for real releases.
const dev = process.env['CAP_DEV'] === '1';

const config: CapacitorConfig = {
  appId: 'dev.rvmladenov.dumichko',
  appName: 'Думичко',
  webDir: 'dist/frontend/browser',
  android: {
    allowMixedContent: dev,
  },
};

export default config;
