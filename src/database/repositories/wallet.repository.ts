import { db } from "../db.js";
import type { Wallet, WalletStatus } from "../types.js";

class WalletRepository {
  add(address: string, source = "manual"): void {
    const now = Math.floor(Date.now() / 1000);

    db.prepare(`
      INSERT INTO wallets (
        address,
        status,
        discovery_source,
        first_seen_at,
        created_at,
        updated_at
      )
      VALUES (?, 'candidate', ?, ?, ?, ?)
      ON CONFLICT(address) DO NOTHING
    `).run(address, source, now, now, now);
  }

  getByAddress(address: string): Wallet | undefined {
    return db.prepare(`
      SELECT * FROM wallets
      WHERE address = ?
    `).get(address) as Wallet | undefined;
  }

  getWatching(limit = 500): Wallet[] {
    return db.prepare(`
      SELECT *
      FROM wallets
      WHERE status = 'watching'
      ORDER BY score DESC
      LIMIT ?
    `).all(limit) as Wallet[];
  }

  getCandidates(limit = 500): Wallet[] {
    return db.prepare(`
      SELECT *
      FROM wallets
      WHERE status = 'candidate'
      ORDER BY created_at ASC
      LIMIT ?
    `).all(limit) as Wallet[];
  }

  updateStatus(
    address: string,
    status: WalletStatus
  ): void {
    db.prepare(`
      UPDATE wallets
      SET status = ?, updated_at = ?
      WHERE address = ?
    `).run(status, Math.floor(Date.now() / 1000), address);
  }

  updateScore(address: string, score: number): void {
    if (!Number.isFinite(score) || score < 0 || score > 100) {
      throw new Error("Wallet score must be between 0 and 100");
    }

    db.prepare(`
      UPDATE wallets
      SET score = ?, updated_at = ?
      WHERE address = ?
    `).run(score, Math.floor(Date.now() / 1000), address);
  }

  updateLastSeen(address: string, timestamp: number): void {
    db.prepare(`
      UPDATE wallets
      SET last_seen_at = ?, updated_at = ?
      WHERE address = ?
    `).run(timestamp, Math.floor(Date.now() / 1000), address);
  }

  count(): number {
    const result = db.prepare(`
      SELECT COUNT(*) as count
      FROM wallets
    `).get() as { count: number };

    return result.count;
  }
}

export const walletRepository = new WalletRepository();
