
import { tradeRepository } from "../database/repositories/trade.repository.js";
import type { DetectedTrade } from "./trade-detector.js";

export function saveDetectedTrades(
  trades: DetectedTrade[],
): number {
  let saved = 0;

  for (let index = 0; index < trades.length; index++) {
    const trade = trades[index];

    const inserted = tradeRepository.insert({
      signature: trade.signature,
      eventIndex: index,
      walletAddress: trade.walletAddress,
      tokenMint: trade.tokenMint,
      side: trade.side,
      tokenAmountRaw: trade.tokenAmountRaw,
      tokenAmountUi: trade.tokenAmountUi,
      quoteMint: trade.quoteMint,
      quoteAmountRaw: trade.quoteAmountRaw,
      quoteAmountUi: trade.quoteAmountUi,
      blockTime: trade.blockTime ?? 0,
    });

    if (inserted) saved++;
  }

  return saved;
}
