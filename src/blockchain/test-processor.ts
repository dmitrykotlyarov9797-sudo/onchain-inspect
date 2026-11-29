
import { solanaService } from "./solana.service.js";
import { processTransaction } from "./transaction-processor.js";
import { closeDatabase } from "../database/db.js";

const SYSTEM_PROGRAM =
  "11111111111111111111111111111111";

async function main() {
  const signatures =
    await solanaService.getLatestSignatures(SYSTEM_PROGRAM, 5);

  if (signatures.length === 0) {
    throw new Error("No signatures found");
  }

  for (const item of signatures) {
    if (item.err !== null) continue;

    const result = await processTransaction(item.signature);

    if (!result) continue;

    console.log("\nProcessed transaction:", result.signature);
    console.log("Slot:", result.slot);
    console.log("Success:", result.success);
    console.log("Fee:", result.feeLamports, "lamports");
    console.log("SOL balance changes:", result.solChanges.length);
    console.log("Token balance changes:", result.tokenChanges.length);
  }

  console.log("\nTransaction processor test passed.");
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => {
    closeDatabase();
  });
