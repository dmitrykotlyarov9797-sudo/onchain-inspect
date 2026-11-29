import { db } from "../db.js";
import type { Checkpoint } from "../types.js";

interface SaveCheckpoint {
  workerName: string;
  scopeKey: string;
  lastSignature: string | null;
  lastSlot: number | null;
}

class CheckpointRepository {
  get(
    workerName: string,
    scopeKey: string
  ): Checkpoint | undefined {
    return db.prepare(`
      SELECT *
      FROM checkpoints
      WHERE worker_name = ?
        AND scope_key = ?
    `).get(workerName, scopeKey) as Checkpoint | undefined;
  }

  save(data: SaveCheckpoint): void {
    const now = Math.floor(Date.now() / 1000);

    db.prepare(`
      INSERT INTO checkpoints (
        worker_name,
        scope_key,
        last_signature,
        last_slot,
        updated_at
      )
      VALUES (?, ?, ?, ?, ?)

      ON CONFLICT(worker_name, scope_key)
      DO UPDATE SET
        last_signature = excluded.last_signature,
        last_slot = excluded.last_slot,
        updated_at = excluded.updated_at
    `).run(
      data.workerName,
      data.scopeKey,
      data.lastSignature,
      data.lastSlot,
      now
    );
  }
}

export const checkpointRepository =
  new CheckpointRepository();
