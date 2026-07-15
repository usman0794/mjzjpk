// Shared "is this nav item active" check, used by both HeaderNavigation
// (desktop) and MobileBottomNav (mobile) so the two navs can't silently
// drift apart the way they did before (mobile used to hardcode its own
// exact-match logic and its own -- wrong -- target paths).
//
// A path is active if the current pathname equals one of `paths` exactly,
// or is nested under one of them (e.g. "/profile/edit-profile" counts as
// "/profile" being active).
export function isActivePath(pathname, paths) {
  return paths.some(path => pathname === path || pathname.startsWith(path + "/"));
}

export default isActivePath;
