PRAGMA foreign_keys = ON;

-- Версии схемы
CREATE TABLE IF NOT EXISTS schema_migrations (
    version INTEGER PRIMARY KEY,
    applied_at INTEGER NOT NULL
);

-- Кошельки
CREATE TABLE IF NOT EXISTS wallets (
    address TEXT PRIMARY KEY,

    status TEXT NOT NULL DEFAULT 'candidate'
        CHECK(status IN ('candidate', 'watching', 'excluded')),

    discovery_source TEXT,

    first_seen_at INTEGER,
    last_seen_at INTEGER,

    score REAL NOT NULL DEFAULT 0
        CHECK(score >= 0 AND score <= 100),

    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_wallets_status
ON wallets(status);

CREATE INDEX IF NOT EXISTS idx_wallets_score
ON wallets(score DESC);

-- Токены
CREATE TABLE IF NOT EXISTS tokens (
    mint TEXT PRIMARY KEY,

    symbol TEXT,
    name TEXT,
    decimals INTEGER,

    first_seen_at INTEGER,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
);

-- Сырые транзакции
CREATE TABLE IF NOT EXISTS transactions (
    signature TEXT PRIMARY KEY,

    slot INTEGER NOT NULL,
    block_time INTEGER,

    fee_lamports TEXT,
    success INTEGER NOT NULL,

    raw_data TEXT,

    created_at INTEGER NOT NULL
);

-- Покупки и продажи
CREATE TABLE IF NOT EXISTS trades (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    signature TEXT NOT NULL,
    event_index INTEGER NOT NULL,

    wallet_address TEXT NOT NULL,
    token_mint TEXT NOT NULL,

    side TEXT NOT NULL
        CHECK(side IN ('buy', 'sell')),

    token_amount_raw TEXT NOT NULL,
    token_amount_ui TEXT NOT NULL,

    quote_mint TEXT,
    quote_amount_raw TEXT,
    quote_amount_ui TEXT,

    price_usd TEXT,

    block_time INTEGER NOT NULL,

    created_at INTEGER NOT NULL,

    FOREIGN KEY(signature)
        REFERENCES transactions(signature),

    FOREIGN KEY(wallet_address)
        REFERENCES wallets(address),

    FOREIGN KEY(token_mint)
        REFERENCES tokens(mint),

    UNIQUE(signature, event_index, wallet_address, token_mint)
);

CREATE INDEX IF NOT EXISTS idx_trades_wallet
ON trades(wallet_address, block_time);

CREATE INDEX IF NOT EXISTS idx_trades_token
ON trades(token_mint, block_time);

CREATE INDEX IF NOT EXISTS idx_trades_signature
ON trades(signature);

-- Переводы токенов
CREATE TABLE IF NOT EXISTS token_transfers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    signature TEXT NOT NULL,
    event_index INTEGER NOT NULL,

    source_wallet TEXT NOT NULL,
    destination_wallet TEXT NOT NULL,

    token_mint TEXT NOT NULL,

    amount_raw TEXT NOT NULL,
    amount_ui TEXT NOT NULL,

    block_time INTEGER NOT NULL,

    created_at INTEGER NOT NULL,

    FOREIGN KEY(signature)
        REFERENCES transactions(signature),

    FOREIGN KEY(token_mint)
        REFERENCES tokens(mint),

    UNIQUE(signature, event_index)
);

CREATE INDEX IF NOT EXISTS idx_transfers_source
ON token_transfers(source_wallet, block_time);

CREATE INDEX IF NOT EXISTS idx_transfers_destination
ON token_transfers(destination_wallet, block_time);

-- Связи кошельков
CREATE TABLE IF NOT EXISTS wallet_links (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    wallet_a TEXT NOT NULL,
    wallet_b TEXT NOT NULL,

    relationship_type TEXT NOT NULL,

    evidence_count INTEGER NOT NULL DEFAULT 1,

    confidence REAL NOT NULL DEFAULT 0
        CHECK(confidence >= 0 AND confidence <= 1),

    first_seen_at INTEGER NOT NULL,
    last_seen_at INTEGER NOT NULL,

    FOREIGN KEY(wallet_a) REFERENCES wallets(address),
    FOREIGN KEY(wallet_b) REFERENCES wallets(address),

    UNIQUE(wallet_a, wallet_b, relationship_type),

    CHECK(wallet_a != wallet_b)
);

-- История метрик кошелька
CREATE TABLE IF NOT EXISTS wallet_metrics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    wallet_address TEXT NOT NULL,

    trades_count INTEGER NOT NULL DEFAULT 0,
    wins INTEGER NOT NULL DEFAULT 0,
    losses INTEGER NOT NULL DEFAULT 0,

    realized_pnl_usd TEXT,
    win_rate REAL,

    wallet_score REAL NOT NULL DEFAULT 0,

    calculated_at INTEGER NOT NULL,

    FOREIGN KEY(wallet_address)
        REFERENCES wallets(address)
);

CREATE INDEX IF NOT EXISTS idx_metrics_wallet
ON wallet_metrics(wallet_address, calculated_at);

-- Торговые сигналы
CREATE TABLE IF NOT EXISTS signals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    dedupe_key TEXT NOT NULL UNIQUE,

    wallet_address TEXT NOT NULL,
    token_mint TEXT NOT NULL,

    signal_type TEXT NOT NULL,

    wallet_score REAL,
    market_data TEXT,

    signature TEXT,

    created_at INTEGER NOT NULL,

    notification_sent INTEGER NOT NULL DEFAULT 0,

    FOREIGN KEY(wallet_address)
        REFERENCES wallets(address),

    FOREIGN KEY(token_mint)
        REFERENCES tokens(mint)
);

CREATE INDEX IF NOT EXISTS idx_signals_created
ON signals(created_at DESC);

-- Checkpoints для независимых Worker
CREATE TABLE IF NOT EXISTS checkpoints (
    worker_name TEXT NOT NULL,
    scope_key TEXT NOT NULL,

    last_signature TEXT,
    last_slot INTEGER,

    updated_at INTEGER NOT NULL,

    PRIMARY KEY(worker_name, scope_key)
);
