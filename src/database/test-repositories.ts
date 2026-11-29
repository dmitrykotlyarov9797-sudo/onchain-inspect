import { closeDatabase, db } from "./db.js";

import {
    checkpointRepository,
} from "./repositories/checkpoint.repository.js";
import { tokenRepository } from "./repositories/token.repository.js";
import {
    transactionRepository,
} from "./repositories/transaction.repository.js";
import { walletRepository } from "./repositories/wallet.repository.js";

const testWallet =
  "11111111111111111111111111111111";

const testToken =
  "So11111111111111111111111111111111111111112";

try {
  console.log("\n1. Testing wallet repository");

  walletRepository.add(testWallet, "test");

  const wallet = walletRepository.getByAddress(testWallet);

  if (!wallet) {
    throw new Error("Wallet was not saved");
  }

  console.log("Wallet saved:", wallet.address);

  console.log("\n2. Testing token repository");

  tokenRepository.upsert({
    mint: testToken,
    symbol: "WSOL",
    name: "Wrapped SOL",
    decimals: 9,
  });

  const token = tokenRepository.getByMint(testToken);

  if (!token) {
    throw new Error("Token was not saved");
  }

  console.log("Token saved:", token.symbol);

  console.log("\n3. Testing transaction repository");

  const signature = "test-signature-001";

  const inserted = transactionRepository.insert({
    signature,
    slot: 100,
    blockTime: Math.floor(Date.now() / 1000),
    feeLamports: "5000",
    success: true,
    rawData: { test: true },
  });

  if (!inserted) {
    throw new Error("Transaction was not inserted");
  }

  const duplicate = transactionRepository.insert({
    signature,
    slot: 100,
    blockTime: Math.floor(Date.now() / 1000),
    feeLamports: "5000",
    success: true,
  });

  if (duplicate) {
    throw new Error("Duplicate transaction was inserted");
  }

  console.log("Transaction uniqueness verified");

  console.log("\n4. Testing checkpoint repository");

  checkpointRepository.save({
    workerName: "monitoring",
    scopeKey: testWallet,
    lastSignature: signature,
    lastSlot: 100,
  });

  const checkpoint = checkpointRepository.get(
    "monitoring",
    testWallet
  );

  if (!checkpoint || checkpoint.last_slot !== 100) {
    throw new Error("Checkpoint was not saved");
  }

  console.log("Checkpoint saved:", checkpoint.last_slot);

  console.log("\nAll repository tests passed!");
} catch (error) {
  console.error("\nRepository tests failed:", error);
  process.exitCode = 1;
} finally {
  db.prepare("DELETE FROM checkpoints WHERE scope_key = ?")
    .run(testWallet);

  db.prepare("DELETE FROM transactions WHERE signature = ?")
    .run("test-signature-001");

  db.prepare("DELETE FROM tokens WHERE mint = ?")
    .run(testToken);

  db.prepare("DELETE FROM wallets WHERE address = ?")
    .run(testWallet);

  closeDatabase();
}
