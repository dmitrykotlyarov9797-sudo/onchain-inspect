
import { discoverWallets } from "./discovery.service.js";
import { closeDatabase } from "../database/db.js";

const TOKEN_MINT = "4CxjZyMNoF1p6eXHXHv1TWpS2X47CuUmLwtGe18spump";

async function main() {
  if (TOKEN_MINT.startsWith("ВСТАВЬ")) {
    throw new Error("Set TOKEN_MINT before running discovery");
  }

  await discoverWallets(TOKEN_MINT);

  console.log("\nDiscovery completed.");
}

main()
  .catch((error: unknown) => {
    console.error("Discovery failed:", error);
    process.exitCode = 1;
  })
  .finally(() => {
    closeDatabase();
  });
