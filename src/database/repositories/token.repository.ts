import { db } from "../db.js";
import type { Token } from "../types.js";

interface UpsertToken {
  mint: string;
  symbol?: string | null;
  name?: string | null;
  decimals?: number | null;
}

class TokenRepository {
  upsert(token: UpsertToken): void {
    const now = Math.floor(Date.now() / 1000);

    db.prepare(`
      INSERT INTO tokens (
        mint, symbol, name, decimals,
        first_seen_at, created_at, updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)

      ON CONFLICT(mint) DO UPDATE SET
        symbol = COALESCE(excluded.symbol, tokens.symbol),
        name = COALESCE(excluded.name, tokens.name),
        decimals = COALESCE(excluded.decimals, tokens.decimals),
        updated_at = excluded.updated_at
    `).run(
      token.mint,
      token.symbol ?? null,
      token.name ?? null,
      token.decimals ?? null,
      now,
      now,
      now
    );
  }

  getByMint(mint: string): Token | undefined {
    return db.prepare(`
      SELECT * FROM tokens WHERE mint = ?
    `).get(mint) as Token | undefined;
  }

  exists(mint: string): boolean {
    return Boolean(
      db.prepare(`
        SELECT 1 FROM tokens WHERE mint = ?
      `).get(mint)
    );
  }
}

export const tokenRepository = new TokenRepository();
