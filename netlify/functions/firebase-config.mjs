// Netlify Function for /api/auth/firebase-config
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

  const config = {
    apiKey: process.env.FIREBASE_API_KEY,
    authDomain: process.env.FIREBASE_AUTH_DOMAIN,
    projectId: process.env.FIREBASE_PROJECT_ID,
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.FIREBASE_APP_ID,
    measurementId: process.env.FIREBASE_MEASUREMENT_ID
  };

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
