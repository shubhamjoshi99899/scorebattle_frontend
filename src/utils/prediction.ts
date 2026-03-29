import type { GameType } from "@/types/room";

export function getPredictionOptions(gameType: GameType) {
  if (gameType === "LAST_DIGIT") {
    return Array.from({ length: 10 }, (_, index) => String(index));
  }

  if (gameType === "WICKETS") {
    return Array.from({ length: 11 }, (_, index) => String(index));
  }

  return ["130-149", "150-169", "170-189", "190-209", "210+"];
}

export function formatGameType(gameType: GameType) {
  if (gameType === "FINAL_SCORE") return "Final Score";
  if (gameType === "LAST_DIGIT") return "Last Digit";
  return "Wickets";
}
