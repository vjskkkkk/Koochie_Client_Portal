// app.config.js
// —————————————————————————————————————————————————————————————
// This runs **only** in Node when Expo starts, never in your client JS.

const { config } = require('dotenv');
config();  // ← loads your .env into process.env

module.exports = ({ expo }) => ({
  expo: {
    ...expo,
    extra: {
      // mirror the exact names in your .env
      FIREBASE_API_KEY:      process.env.FIREBASE_API_KEY,
      FIREBASE_AUTH_DOMAIN:  process.env.FIREBASE_AUTH_DOMAIN,
      FIREBASE_PROJECT_ID:   process.env.FIREBASE_PROJECT_ID,
      FIREBASE_STORAGE_BUCKET:     process.env.FIREBASE_STORAGE_BUCKET,
      FIREBASE_MESSAGING_SENDER_ID: process.env.FIREBASE_MESSAGING_SENDER_ID,
      FIREBASE_APP_ID:       process.env.FIREBASE_APP_ID,
      FIREBASE_MEASUREMENT_ID: process.env.FIREBASE_MEASUREMENT_ID,
    },
  },
});
