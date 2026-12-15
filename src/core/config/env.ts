function requireEnv(name: keyof ImportMetaEnv): string {
  const value = import.meta.env[name]
  if (!value) {
    throw new Error(`Falta la variable de entorno ${name}. Revisa tu archivo .env`)
  }
  return value
}

export const env = {
  apiUrl: requireEnv('VITE_API_URL').replace(/\/$/, ''),
} as const
