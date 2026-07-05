export const DEMO_USER_UID = "demo-user-001";
export const DEMO_USER_EMAIL = "demo@cold-chain-wise.com";
export const DEMO_USER_NAME = "Demo User";

export const isDemoUser = (user?: { uid?: string | null } | null) =>
  Boolean(user && user.uid === DEMO_USER_UID);

export const shouldUseDemoData = (user?: { uid?: string | null } | null) =>
  !user || isDemoUser(user);
