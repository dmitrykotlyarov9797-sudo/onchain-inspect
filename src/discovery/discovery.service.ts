
import type { ProcessedTransaction } from "../blockchain/transaction-processor.js";
import { processTransaction } from "../blockchain/transaction-processor.js";
import { walletRepository } from "../database/repositories/wallet.repository.js";
import { getTokenActivity } from "./token-discovery.js";
import { analyzeWallet } from "./wallet-analyzer.js";
export async function discoverWallets(
  mintAddress: string,
): Promise<void> {
  console.log(`Starting discovery for token: ${mintAddress}`);

  const activity = await getTokenActivity(mintAddress, 100);

  console.log(`Found ${activity.length} signatures`);

const processedTransactions: ProcessedTransaction[] = [];

  for (const item of activity) {
    try {
      const transaction = await processTransaction(item.signature);

      if (!transaction || !transaction.success) continue;

      processedTransactions.push(transaction);

      const owners = new Set(
        transaction.tokenChanges
          .map((change) => change.owner)
          .filter((owner) => owner.length > 0),
      );

      for (const owner of owners) {
        walletRepository.add(owner, "token_activity");
      }
    } catch (error) {
      console.error(
        `Failed to process ${item.signature}:`,
        error,
      );
    }
  }

  console.log(
    `Successfully processed ${processedTransactions.length} transactions`,
  );

  const candidates = walletRepository.getCandidates(100);

  console.log(`Analyzing ${candidates.length} candidates`);

  for (const wallet of candidates) {
    const stats = analyzeWallet(
      wallet.address,
      processedTransactions,
    );

    console.log(
      wallet.address,
      `buys=${stats.buys}`,
      `sells=${stats.sells}`,
      `tokens=${stats.tokensTraded}`,
    );
  }

  console.log("Discovery completed.");
}
