// Android emulator + backend running on your PC (`npm run android:dev`).
// 10.0.2.2 is how the emulator reaches your PC's localhost.
// On a real phone, use your PC's Wi-Fi IP instead, e.g. http://192.168.1.20:3000/api
export const environment = {
  production: false,
  apiUrl: 'http://10.0.2.2:3000/api',
};
