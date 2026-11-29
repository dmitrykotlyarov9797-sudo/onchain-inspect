
import { heliusClient } from "./helius.client.js";
import type {
  SolanaSignatureInfo,
  SolanaTransactionResponse,
  SignaturesPageOptions,
} from "./solana.types.js";

export class SolanaService {
  async getSignatures(
    address: string,
    options: SignaturesPageOptions = {},
  ): Promise<SolanaSignatureInfo[]> {
    const limit = options.limit ?? 100;

    if (!Number.isInteger(limit) || limit < 1 || limit > 1000) {
      throw new Error("Signature limit must be between 1 and 1000");
    }

    return heliusClient.call<SolanaSignatureInfo[]>(
      "getSignaturesForAddress",
      [
        address,
        {
          limit,
          ...(options.before ? { before: options.before } : {}),
          ...(options.until ? { until: options.until } : {}),
          commitment: "confirmed",
        },
      ],
    );
  }

  async getTransaction(
    signature: string,
  ): Promise<SolanaTransactionResponse | null> {
    return heliusClient.call<SolanaTransactionResponse | null>(
      "getTransaction",
      [
        signature,
        {
          encoding: "json",
          commitment: "confirmed",
          maxSupportedTransactionVersion: 1,
        },
      ],
    );
  }

  async getLatestSignatures(
    address: string,
    limit = 10,
  ): Promise<SolanaSignatureInfo[]> {
    return this.getSignatures(address, { limit });
  }
}

export const solanaService = new SolanaService();
