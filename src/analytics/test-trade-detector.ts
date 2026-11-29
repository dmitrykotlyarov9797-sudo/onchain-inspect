
import { processTransaction } from "../blockchain/transaction-processor.js";
import { detectTrades } from "./trade-detector.js";
import { saveDetectedTrades } from "./trade-saver.js";
import { closeDatabase } from "../database/db.js";

const WALLET_ADDRESS = "ВСТАВЬ_АДРЕС_ТЕСТОВОГО_КОШЕЛЬКА";
const SIGNATURE = "ВСТАВЬ_SIGNATURE_SWAP_ТРАНЗАКЦИИ";

async function main() {
  const transaction = await processTransaction(SIGNATURE);

  if (!transaction) {
    throw new Error("Transaction not found");
  }

  const trades = detectTrades(transaction, WALLET_ADDRESS);

  console.log("Detected trades:", trades.length);
  console.dir(trades, { depth: null });

  const saved = saveDetectedTrades(trades);

  console.log("Saved trades:", saved);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => {
    closeDatabase();
  });
