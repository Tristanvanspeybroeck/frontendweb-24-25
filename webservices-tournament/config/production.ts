export default {
  cors: {
    origins: ['https://frontend-2425-tristanvanspeybroeck.onrender.com'],
  },
  auth: {
    jwt: {
      expirationInterval: 7 * 24 * 60 * 60, // s (7 days)
    },
  },
};
