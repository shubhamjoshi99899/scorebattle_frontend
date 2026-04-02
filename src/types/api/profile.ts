export type ProfileDto = {
  id: string;
  name: string;
  email?: string | null;
  avatarSeed?: string | null;
  avatarUrl?: string | null;
  credits: number;
  provider?: "google" | null;
  preferredTeamSlug?: string | null;
  setupComplete?: boolean;
  notifications?: {
    liveMatches?: boolean;
    news?: boolean;
    fantasy?: boolean;
  } | null;
};
