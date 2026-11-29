import { db } from "../db.js";

export interface NewTransaction {
  signature: string;
  slot: number;
  blockTime: number | null;
  feeLamports: string | null;
  success: boolean;
  rawData?: unknown;
}

class TransactionRepository {
  insert(transaction: NewTransaction): boolean {
    const result = db.prepare(`
      INSERT INTO transactions (
        signature,
        slot,
        block_time,
        fee_lamports,
        success,
        raw_data,
        created_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)

      ON CONFLICT(signature) DO NOTHING
    `).run(
      transaction.signature,
      transaction.slot,
      transaction.blockTime,
      transaction.feeLamports,
      transaction.success ? 1 : 0,
      transaction.rawData === undefined
        ? null
        : JSON.stringify(transaction.rawData),
      Math.floor(Date.now() / 1000)
    );

    return result.changes > 0;
  }

  exists(signature: string): boolean {
    return Boolean(
      db.prepare(`
        SELECT 1 FROM transactions
        WHERE signature = ?
      `).get(signature)
    );
  }

  getBySignature(signature: string) {
    return db.prepare(`
      SELECT * FROM transactions
      WHERE signature = ?
    `).get(signature);
  }

  getRecent(limit = 100) {
    return db.prepare(`
      SELECT *
      FROM transactions
      ORDER BY slot DESC
      LIMIT ?
    `).all(limit);
  }
}

export const transactionRepository =
  new TransactionRepository();
