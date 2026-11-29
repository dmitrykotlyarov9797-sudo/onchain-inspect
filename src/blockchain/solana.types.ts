
export interface SolanaSignatureInfo {
  signature: string;
  slot: number;
  blockTime: number | null;
  err: unknown | null;
  memo: string | null;
  confirmationStatus?: string;
}

export interface SolanaTransactionResponse {
  slot: number;
  blockTime: number | null;
  transaction: {
    signatures: string[];
    message: unknown;
  };
  meta: {
    err: unknown | null;
    fee: number;
    preBalances: number[];
    postBalances: number[];
    preTokenBalances?: unknown[];
    postTokenBalances?: unknown[];
    innerInstructions?: unknown[] | null;
    logMessages?: string[] | null;
  } | null;
  version?: number | "legacy";
}

export interface SignaturesPageOptions {
  limit?: number;
  before?: string;
  until?: string;
}
