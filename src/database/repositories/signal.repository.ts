import { db } from "../db.js";
import type { Signal } from "../types.js";

export interface NewSignal {
  dedupeKey: string;
  walletAddress: string;
  tokenMint: string;
  signalType: string;
  walletScore?: number | null;
  marketData?: unknown;
  signature?: string | null;
}

class SignalRepository {
  insert(signal: NewSignal): boolean {
    const result = db.prepare(`
      INSERT INTO signals (
        dedupe_key,
        wallet_address,
        token_mint,
        signal_type,
        wallet_score,
        market_data,
        signature,
        created_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)

      ON CONFLICT(dedupe_key) DO NOTHING
    `).run(
      signal.dedupeKey,
      signal.walletAddress,
      signal.tokenMint,
      signal.signalType,
      signal.walletScore ?? null,
      signal.marketData === undefined
        ? null
        : JSON.stringify(signal.marketData),
      signal.signature ?? null,
      Math.floor(Date.now() / 1000)
    );

    return result.changes > 0;
  }

  getPendingNotifications(limit = 50): Signal[] {
    return db.prepare(`
      SELECT *
      FROM signals
      WHERE notification_sent = 0
      ORDER BY created_at ASC
      LIMIT ?
    `).all(limit) as Signal[];
  }

  markNotificationSent(id: number): void {
    db.prepare(`
      UPDATE signals
      SET notification_sent = 1
      WHERE id = ?
    `).run(id);
  }

  getRecent(limit = 100): Signal[] {
    return db.prepare(`
      SELECT *
      FROM signals
      ORDER BY created_at DESC
      LIMIT ?
    `).all(limit) as Signal[];
  }
}

export const signalRepository = new SignalRepository();
