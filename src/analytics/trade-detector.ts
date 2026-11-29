
import type { ProcessedTransaction } from "../blockchain/transaction-processor.js";

const WSOL_MINT =
  "So11111111111111111111111111111111111111112";

const USDC_MINT =
  "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";

const USDT_MINT =
  "Es9vMFrzaCERz9d6tKj7s1vK9X7G5Y6wY8Y9Z5Y6wY8Y";

const QUOTE_MINTS = new Set([
  WSOL_MINT,
  USDC_MINT,
  USDT_MINT,
]);

export interface DetectedTrade {
  walletAddress: string;
  tokenMint: string;
  side: "buy" | "sell";
  tokenAmountRaw: string;
  tokenAmountUi: string;
  quoteMint: string;
  quoteAmountRaw: string;
  quoteAmountUi: string;
  blockTime: number | null;
  signature: string;
}

export function detectTrades(
  transaction: ProcessedTransaction,
  walletAddress: string,
): DetectedTrade[] {
  const changes = transaction.tokenChanges.filter(
    (item) => item.owner === walletAddress,
  );

  const incoming = changes.filter((item) => item.change > 0n);
  const outgoing = changes.filter((item) => item.change < 0n);

  const trades: DetectedTrade[] = [];

  for (const received of incoming) {
    if (QUOTE_MINTS.has(received.mint)) continue;

    const spent = outgoing.find(
      (item) => QUOTE_MINTS.has(item.mint),
    );

    if (!spent) continue;

    const quoteAmount = -spent.change;

    trades.push({
      walletAddress,
      tokenMint: received.mint,
      side: "buy",
      tokenAmountRaw: received.change.toString(),
      tokenAmountUi: formatAmount(
        received.change,
        received.decimals,
      ),
      quoteMint: spent.mint,
      quoteAmountRaw: quoteAmount.toString(),
      quoteAmountUi: formatAmount(
        quoteAmount,
        spent.decimals,
      ),
      blockTime: transaction.blockTime,
      signature: transaction.signature,
    });
  }

  for (const sold of outgoing) {
    if (QUOTE_MINTS.has(sold.mint)) continue;

    const receivedQuote = incoming.find(
      (item) => QUOTE_MINTS.has(item.mint),
    );

    if (!receivedQuote) continue;

    const quoteAmount = receivedQuote.change;

    trades.push({
      walletAddress,
      tokenMint: sold.mint,
      side: "sell",
      tokenAmountRaw: (-sold.change).toString(),
      tokenAmountUi: formatAmount(
        -sold.change,
        sold.decimals,
      ),
      quoteMint: receivedQuote.mint,
      quoteAmountRaw: quoteAmount.toString(),
      quoteAmountUi: formatAmount(
        quoteAmount,
        receivedQuote.decimals,
      ),
      blockTime: transaction.blockTime,
      signature: transaction.signature,
    });
  }

  return trades;
}

function formatAmount(
  amount: bigint,
  decimals: number,
): string {
  const divisor = 10n ** BigInt(decimals);
  const whole = amount / divisor;
  const fraction = amount % divisor;

  if (fraction === 0n) return whole.toString();

  return `${whole}.${fraction
    .toString()
    .padStart(decimals, "0")
    .replace(/0+$/, "")}`;
}
