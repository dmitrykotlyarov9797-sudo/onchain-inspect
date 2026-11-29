
import { solanaService } from "./solana.service.js";

const SYSTEM_PROGRAM =
  "11111111111111111111111111111111";

async function main() {
  console.log("Testing Helius RPC...\n");

  const signatures =
    await solanaService.getLatestSignatures(
      SYSTEM_PROGRAM,
      5,
    );

  console.log("Signatures received:", signatures.length);

  if (signatures.length === 0) {
    throw new Error("No signatures returned");
  }

  const first = signatures[0];

  console.log("\nLatest signature:");
  console.log(first.signature);
  console.log("Slot:", first.slot);
  console.log("Block time:", first.blockTime);

  console.log("\nFetching transaction...");

  const transaction =
    await solanaService.getTransaction(first.signature);

  if (!transaction) {
    throw new Error("Transaction not found");
  }

  console.log("Transaction received:");
  console.log("Slot:", transaction.slot);
  console.log("Fee:", transaction.meta?.fee);
  console.log("Success:", transaction.meta?.err === null);

  console.log("\nHelius RPC test passed.");
}

main().catch((error: unknown) => {
  console.error("Helius test failed:", error);
  process.exitCode = 1;
});
