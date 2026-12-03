const OPEN_PATHS = ['/', '/entrar', '/criar-conta'];

export function isPublicPath(pathname: string) {
  return OPEN_PATHS.some((path) => pathname === path || (path !== '/' && pathname.startsWith(`${path}/`)));
}
