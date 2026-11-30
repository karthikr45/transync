// Session boundary. Storage is isolated in its adapter until the backend supports HttpOnly sessions.
export {
  setSession,
  clearSession,
  getToken,
  getRefreshToken,
  getUserKind,
  getCurrentUser,
  getCurrentEndUser,
  destinationForUser,
  currentSessionDestination,
  logout,
  updateEndUserProfile,
} from "./session/browser-session";
export type { UserKind } from "./session/browser-session";
