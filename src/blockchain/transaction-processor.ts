
import { solanaService } from "./solana.service.js";
import { transactionRepository } from "../database/repositories/transaction.repository.js";
import {
  parseSolBalanceChanges,
  parseTokenBalanceChanges,
} from "./balance-parser.js";

export interface ProcessedTransaction {
  signature: string;
  slot: number;
  blockTime: number | null;
  success: boolean;
  feeLamports: string;
  solChanges: ReturnType<typeof parseSolBalanceChanges>;
  tokenChanges: ReturnType<typeof parseTokenBalanceChanges>;
}

export async function processTransaction(
  signature: string,
): Promise<ProcessedTransaction | null> {
  const transaction = await solanaService.getTransaction(signature);

  if (!transaction) return null;

  const meta = transaction.meta;

  if (!meta) {
    throw new Error(`Transaction ${signature} has no metadata`);
  }

  const processed: ProcessedTransaction = {
    signature,
    slot: transaction.slot,
    blockTime: transaction.blockTime,
    success: meta.err === null,
    feeLamports: String(meta.fee),
    solChanges: parseSolBalanceChanges(transaction),
    tokenChanges: parseTokenBalanceChanges(transaction),
  };

  transactionRepository.insert({
    signature,
    slot: transaction.slot,
    blockTime: transaction.blockTime,
    feeLamports: processed.feeLamports,
    success: processed.success,
    rawData: transaction,
  });

  return processed;
}
