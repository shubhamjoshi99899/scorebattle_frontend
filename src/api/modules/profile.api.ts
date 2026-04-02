import type { ProfileDto } from "@/types/api/profile";
import { getCurrentProfile } from "@/api/modules/predictions.api";

export async function getProfile(userId: string): Promise<ProfileDto | null> {
  void userId;
  return getCurrentProfile();
}
