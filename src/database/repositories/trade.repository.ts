import { db } from "../db.js";

export interface NewTrade {
  signature: string;
  eventIndex: number;
  walletAddress: string;
  tokenMint: string;
  side: "buy" | "sell";

  tokenAmountRaw: string;
  tokenAmountUi: string;

  quoteMint?: string | null;
  quoteAmountRaw?: string | null;
  quoteAmountUi?: string | null;

  priceUsd?: string | null;
  blockTime: number;
}

class TradeRepository {
  insert(trade: NewTrade): boolean {
    const result = db.prepare(`
      INSERT INTO trades (
        signature,
        event_index,
        wallet_address,
        token_mint,
        side,
        token_amount_raw,
        token_amount_ui,
        quote_mint,
        quote_amount_raw,
        quote_amount_ui,
        price_usd,
        block_time,
        created_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)

      ON CONFLICT(
        signature,
        event_index,
        wallet_address,
        token_mint
      ) DO NOTHING
    `).run(
      trade.signature,
      trade.eventIndex,
      trade.walletAddress,
      trade.tokenMint,
      trade.side,
      trade.tokenAmountRaw,
      trade.tokenAmountUi,
      trade.quoteMint ?? null,
      trade.quoteAmountRaw ?? null,
      trade.quoteAmountUi ?? null,
      trade.priceUsd ?? null,
      trade.blockTime,
      Math.floor(Date.now() / 1000)
    );

    return result.changes > 0;
  }

  getByWallet(address: string, limit = 100) {
    return db.prepare(`
      SELECT *
      FROM trades
      WHERE wallet_address = ?
      ORDER BY block_time DESC
      LIMIT ?
    `).all(address, limit);
  }

  getByToken(mint: string, limit = 100) {
    return db.prepare(`
      SELECT *
      FROM trades
      WHERE token_mint = ?
      ORDER BY block_time DESC
      LIMIT ?
    `).all(mint, limit);
  }

  countByWallet(address: string): number {
    const result = db.prepare(`
      SELECT COUNT(*) AS count
      FROM trades
      WHERE wallet_address = ?
    `).get(address) as { count: number };

    return result.count;
  }
}

export const tradeRepository = new TradeRepository();
