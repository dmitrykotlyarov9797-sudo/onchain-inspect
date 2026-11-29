export type WalletStatus =
  | "candidate"
  | "watching"
  | "excluded";

export interface Wallet {
  address: string;
  status: WalletStatus;
  discovery_source: string | null;
  first_seen_at: number | null;
  last_seen_at: number | null;
  score: number;
  created_at: number;
  updated_at: number;
}

export interface Token {
  mint: string;
  symbol: string | null;
  name: string | null;
  decimals: number | null;
  first_seen_at: number | null;
  created_at: number;
  updated_at: number;
}

export interface Checkpoint {
  worker_name: string;
  scope_key: string;
  last_signature: string | null;
  last_slot: number | null;
  updated_at: number;
}

export interface Signal {
  id: number;
  dedupe_key: string;
  wallet_address: string;
  token_mint: string;
  signal_type: string;
  wallet_score: number | null;
  market_data: string | null;
  signature: string | null;
  created_at: number;
  notification_sent: number;
}
