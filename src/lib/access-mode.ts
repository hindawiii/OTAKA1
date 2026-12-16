// Temporary content-review mode. This never creates a session or bypasses RLS.
export const CONTENT_REVIEW_MODE = true;

export function entryDestination(reviewMode: boolean): "/dashboard" | "/auth" {
  return reviewMode ? "/dashboard" : "/auth";
}

export function canUsePrivateChat(userId: string | null): boolean {
  return Boolean(userId);
}
