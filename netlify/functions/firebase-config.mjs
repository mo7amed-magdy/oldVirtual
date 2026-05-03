// Netlify Function for /api/auth/firebase-config
// Config injected at build time from netlify.toml [build.environment]
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCV7wg1wHj5XSU4mBCdCiFU6zfahHhQApM",
  authDomain: "virtual-tracker-test.firebaseapp.com",
  projectId: "virtual-tracker-test",
  storageBucket: "virtual-tracker-test.firebasestorage.app",
  messagingSenderId: "1070359147099",
  appId: "1:1070359147099:web:dd1e6ccfff4a36131cc57e",
  measurementId: "G-EV82SB6G67"
};

export default async (req, context) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
  };

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers });
  }

  const config = FIREBASE_CONFIG;

  // Check required fields
  if (!config.apiKey || !config.authDomain || !config.projectId || !config.appId) {
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: 'Firebase web app config is not set on the server (FIREBASE_API_KEY, FIREBASE_AUTH_DOMAIN, ...)' 
      }),
      { status: 503, headers }
    );
  }

  return new Response(
    JSON.stringify({ success: true, config }),
    { status: 200, headers }
  );
};

export const config = {
  path: '/api/auth/firebase-config'
};
