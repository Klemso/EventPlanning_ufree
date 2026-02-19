// front/api.ts
// Configuration de l'API avec variables d'environnement

function getDevHost(): string {
  return process.env.EXPO_PUBLIC_API_HOST || '192.168.1.68';
}

function getDevPort(): string {
  return process.env.EXPO_PUBLIC_API_PORT || '3001';
}

function getDevProtocol(): string {
  return process.env.EXPO_PUBLIC_API_PROTOCOL || 'http';
}

export const API_BASE = __DEV__
  ? `${getDevProtocol()}://${getDevHost()}:${getDevPort()}`
  : process.env.EXPO_PUBLIC_API_BASE_URL || 'https://api.myapp.com/';

console.log('⚙️ Resolved API_BASE =', API_BASE);
console.log('⚙️ Environment:', {
  host: getDevHost(),
  port: getDevPort(),
  protocol: getDevProtocol(),
  isDev: __DEV__
});