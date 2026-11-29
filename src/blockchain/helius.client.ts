
import { env } from "../config/env.js";

interface JsonRpcResponse<T> {
  jsonrpc: string;
  id: number | string;
  result?: T;
  error?: {
    code: number;
    message: string;
    data?: unknown;
  };
}

const sleep = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export class HeliusClient {
  private readonly endpoint: string;
  private requestId = 0;
  private lastRequestAt = 0;

  // Около 5 запросов в секунду — запас относительно лимита.
  private readonly minRequestIntervalMs = 200;

  constructor() {
    const cluster =
      env.SOLANA_NETWORK === "mainnet-beta"
        ? "mainnet"
        : "devnet";

    this.endpoint =
      `https://${cluster}.helius-rpc.com/?api-key=${env.HELIUS_API_KEY}`;
  }

  private async waitForRateLimit(): Promise<void> {
    const elapsed = Date.now() - this.lastRequestAt;
    const wait = this.minRequestIntervalMs - elapsed;

    if (wait > 0) {
      await sleep(wait);
    }

    this.lastRequestAt = Date.now();
  }

  async call<T>(
    method: string,
    params: unknown[],
  ): Promise<T> {
    const maxAttempts = 5;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      await this.waitForRateLimit();

      try {
        const response = await fetch(this.endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            jsonrpc: "2.0",
            id: ++this.requestId,
            method,
            params,
          }),
          signal: AbortSignal.timeout(20_000),
        });

        if (response.status === 429 || response.status >= 500) {
          if (attempt === maxAttempts - 1) {
            throw new Error(
              `Helius HTTP error after retries: ${response.status}`,
            );
          }

          const retryAfter = Number(
            response.headers.get("retry-after"),
          );

          const delay = Number.isFinite(retryAfter) && retryAfter > 0
            ? retryAfter * 1000
            : 1000 * 2 ** attempt;

          console.warn(
            `Helius HTTP ${response.status}. Retry in ${delay}ms`,
          );

          await sleep(delay);
          continue;
        }

        if (!response.ok) {
          throw new Error(
            `Helius HTTP error: ${response.status} ${response.statusText}`,
          );
        }

        const data =
          (await response.json()) as JsonRpcResponse<T>;

        if (data.error) {
          throw new Error(
            `Helius RPC error ${data.error.code}: ${data.error.message}`,
          );
        }

        if (!("result" in data)) {
          throw new Error("Helius RPC response has no result");
        }

        return data.result as T;
      } catch (error) {
        if (
          error instanceof Error &&
          error.message.startsWith("Helius HTTP error after retries")
        ) {
          throw error;
        }

        if (attempt === maxAttempts - 1) {
          throw error;
        }

        const delay = 1000 * 2 ** attempt;

        console.warn(
          `Helius request failed. Retry in ${delay}ms`,
        );

        await sleep(delay);
      }
    }

    throw new Error("Helius request failed after retries");
  }
}

export const heliusClient = new HeliusClient();
