import 'dotenv/config';

const requiredEnvironmentVariables = ['MONGODB_URI', 'JWT_SECRET'];

const cookieSameSite = (
  process.env.COOKIE_SAME_SITE || 'lax'
).toLowerCase();

if (!['strict', 'lax', 'none'].includes(cookieSameSite)) {
  throw new Error(
    'COOKIE_SAME_SITE must be strict, lax, or none.'
  );
}

export const validateEnvironment = () => {
  const missingVariables = requiredEnvironmentVariables.filter(
    (variable) => !process.env[variable]
  );

  if (missingVariables.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missingVariables.join(', ')}`
    );
  }

  if (cookieSameSite === 'none' && process.env.COOKIE_SECURE !== 'true') {
    throw new Error(
      'COOKIE_SECURE must be true when COOKIE_SAME_SITE is none.'
    );
  }
};

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongodbUri: process.env.MONGODB_URI,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  cookieSecure: process.env.COOKIE_SECURE === 'true',
  cookieSameSite,
};
