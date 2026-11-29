
import { solanaService } from "../blockchain/solana.service.js";

export interface TokenActivity {
  signature: string;
  slot: number;
  blockTime: number | null;
}

export async function getTokenActivity(
  mintAddress: string,
  limit = 100,
): Promise<TokenActivity[]> {
  const signatures = await solanaService.getSignatures(
    mintAddress,
    { limit },
  );

  return signatures.map((item) => ({
    signature: item.signature,
    slot: item.slot,
    blockTime: item.blockTime,
  }));
}
