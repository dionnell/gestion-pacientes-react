/**
 * El access token vive solo en memoria (no en localStorage): así un script
 * malicioso no puede robarlo del almacenamiento del navegador.
 * Al recargar la página se recupera con la cookie de refresh.
 */
let accessToken: string | null = null

export const tokenStore = {
  get: (): string | null => accessToken,
  set: (token: string | null): void => {
    accessToken = token
  },
}
