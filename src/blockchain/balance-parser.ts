
import type { SolanaTransactionResponse } from "./solana.types.js";

export interface TokenBalanceChange {
  owner: string;
  mint: string;
  decimals: number;
  before: bigint;
  after: bigint;
  change: bigint;
}

export interface SolBalanceChange {
  address: string;
  beforeLamports: bigint;
  afterLamports: bigint;
  changeLamports: bigint;
}

interface RawTokenBalance {
  accountIndex: number;
  mint: string;
  owner?: string;
  uiTokenAmount: {
    amount: string;
    decimals: number;
  };
}

export function parseTokenBalanceChanges(
  transaction: SolanaTransactionResponse,
): TokenBalanceChange[] {
  const meta = transaction.meta;

  if (!meta) return [];

  const before = (meta.preTokenBalances ?? []) as RawTokenBalance[];
  const after = (meta.postTokenBalances ?? []) as RawTokenBalance[];

  const balances = new Map<
    string,
    {
      owner: string;
      mint: string;
      decimals: number;
      before: bigint;
      after: bigint;
    }
  >();

  for (const item of before) {
    const key = `${item.accountIndex}:${item.mint}`;

    balances.set(key, {
      owner: item.owner ?? "",
      mint: item.mint,
      decimals: item.uiTokenAmount.decimals,
      before: BigInt(item.uiTokenAmount.amount),
      after: 0n,
    });
  }

  for (const item of after) {
    const key = `${item.accountIndex}:${item.mint}`;
    const existing = balances.get(key);

    if (existing) {
      existing.after = BigInt(item.uiTokenAmount.amount);
      if (item.owner) existing.owner = item.owner;
    } else {
      balances.set(key, {
        owner: item.owner ?? "",
        mint: item.mint,
        decimals: item.uiTokenAmount.decimals,
        before: 0n,
        after: BigInt(item.uiTokenAmount.amount),
      });
    }
  }

  return [...balances.values()]
    .filter((item) => item.before !== item.after)
    .map((item) => ({
      ...item,
      change: item.after - item.before,
    }));
}

export function parseSolBalanceChanges(
  transaction: SolanaTransactionResponse,
): SolBalanceChange[] {
  const meta = transaction.meta;

  if (!meta) return [];

  const accountKeys = (
    transaction.transaction.message as {
      accountKeys?: Array<string | { pubkey: string }>;
    }
  ).accountKeys ?? [];

  return accountKeys.map((account, index) => {
    const address =
      typeof account === "string" ? account : account.pubkey;

    const before = BigInt(meta.preBalances[index] ?? 0);
    const after = BigInt(meta.postBalances[index] ?? 0);

    return {
      address,
      beforeLamports: before,
      afterLamports: after,
      changeLamports: after - before,
    };
  }).filter((item) => item.changeLamports !== 0n);
}
