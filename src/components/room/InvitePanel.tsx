"use client";

import { useState } from "react";

import { buildRoomShareText, shareRoom } from "@/utils/share";

type InvitePanelProps = {
  roomCode: string;
  roomUrl: string;
  matchLabel: string;
};

export function InvitePanel({
  roomCode,
  roomUrl,
  matchLabel,
}: InvitePanelProps) {
  const [message, setMessage] = useState<string | null>(null);

  async function handleShare() {
    const text = buildRoomShareText(roomCode, matchLabel);
    const usedNativeShare = await shareRoom({
      title: `Join room ${roomCode}`,
      text,
      url: roomUrl,
    });

    setMessage(usedNativeShare ? "Share sheet opened." : "Invite copied to clipboard.");
  }

  return (
    <div className="card-surface rounded-2xl p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-text">Invite friends</h3>
          <p className="mt-1 text-sm text-muted">Room code {roomCode}</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => void handleShare()}
          className="rounded-2xl bg-elevated px-4 py-3 text-sm font-semibold text-text"
        >
          Share
        </button>
        <button
          type="button"
          onClick={async () => {
            if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
              await navigator.clipboard.writeText(roomUrl);
              setMessage("Room link copied.");
              return;
            }

            setMessage("Clipboard is not available on this device.");
          }}
          className="rounded-2xl bg-accent px-4 py-3 text-sm font-semibold text-[#05130a]"
        >
          Copy Link
        </button>
      </div>

      {message ? <p className="mt-3 text-xs text-muted">{message}</p> : null}
    </div>
  );
}
