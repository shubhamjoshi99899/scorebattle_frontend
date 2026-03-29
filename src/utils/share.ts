type SharePayload = {
  title: string;
  text: string;
  url: string;
};

export function buildRoomShareText(roomCode: string, matchLabel: string) {
  return `Join my IPL Live room ${roomCode} for ${matchLabel}. Lock your prediction and track the leaderboard live.`;
}

export async function shareRoom(payload: SharePayload) {
  if (typeof navigator !== "undefined" && navigator.share) {
    await navigator.share(payload);
    return true;
  }

  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(`${payload.text} ${payload.url}`);
    return false;
  }

  return false;
}
