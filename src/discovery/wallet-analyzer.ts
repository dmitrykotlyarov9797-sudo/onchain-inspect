
import type { ProcessedTransaction } from "../blockchain/transaction-processor.js";
import { detectTrades } from "../analytics/trade-detector.js";

export interface WalletTradeStats {
  walletAddress: string;
  buys: number;
  sells: number;
  tokensTraded: number;
  totalBought: number;
  totalSold: number;
}

export function analyzeWallet(
  walletAddress: string,
  transactions: ProcessedTransaction[],
): WalletTradeStats {
  let buys = 0;
  let sells = 0;

  const tokens = new Set<string>();

  for (const transaction of transactions) {
    if (!transaction.success) continue;

    const trades = detectTrades(transaction, walletAddress);

    for (const trade of trades) {
      tokens.add(trade.tokenMint);

      if (trade.side === "buy") buys++;
      if (trade.side === "sell") sells++;
    }
  }

  return {
    walletAddress,
    buys,
    sells,
    tokensTraded: tokens.size,
    totalBought: buys,
    totalSold: sells,
  };
}
