"use client";

import { useMemo, useState } from "react";

import type { Room } from "@/types/room";
import { getPredictionOptions } from "@/utils/prediction";

type PredictionGridProps = {
  room: Room;
  currentUserId: string;
  isSubmitting?: boolean;
  requiresAuth?: boolean;
  requiresSetup?: boolean;
  onSubmit: (value: string) => void;
};

export function PredictionGrid({
  room,
  currentUserId,
  isSubmitting = false,
  requiresAuth = false,
  requiresSetup = false,
  onSubmit,
}: PredictionGridProps) {
  const [selectedValue, setSelectedValue] = useState("");
  const lockedPrediction =
    room.predictions.find((prediction) => prediction.userId === currentUserId) ?? null;
  const options = useMemo(() => getPredictionOptions(room.gameType), [room.gameType]);

  return (
    <div className="card-surface rounded-2xl p-4">
      <h3 className="text-sm font-semibold text-text">Make your prediction</h3>
      <p className="mt-1 text-sm text-muted">
        {lockedPrediction
          ? "Prediction locked"
          : requiresAuth
            ? "Sign in with Google to submit a prediction."
            : requiresSetup
              ? "Finish your setup to unlock predictions."
              : "Pick one option and lock it in."}
      </p>

      <div
        className={`mt-4 grid gap-3 ${
          room.gameType === "LAST_DIGIT" ? "grid-cols-5" : "grid-cols-3"
        }`}
      >
        {options.map((option) => {
          const active = lockedPrediction?.value === option || selectedValue === option;
          return (
            <button
              key={option}
              type="button"
              disabled={Boolean(lockedPrediction)}
              onClick={() => setSelectedValue(option)}
              className={`min-h-12 rounded-2xl border px-3 py-3 text-sm font-semibold transition duration-200 ${
                active
                  ? "border-accent bg-accent/15 text-accent"
                  : "border-border bg-elevated text-text"
              } disabled:cursor-not-allowed disabled:opacity-90`}
            >
              {option}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        disabled={Boolean(lockedPrediction) || isSubmitting || (!selectedValue && !requiresAuth && !requiresSetup)}
        onClick={() => onSubmit(selectedValue)}
        className="mt-4 w-full rounded-full bg-accent px-4 py-3 text-sm font-semibold text-[#05130a] disabled:opacity-50"
      >
        {lockedPrediction
          ? `Locked: ${lockedPrediction.value}`
          : requiresAuth
            ? "Sign in to Predict"
            : requiresSetup
              ? "Finish Setup"
          : isSubmitting
            ? "Submitting..."
            : "Lock Prediction"}
      </button>
    </div>
  );
}
