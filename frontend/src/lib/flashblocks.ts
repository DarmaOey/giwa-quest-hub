/**
 * Flashblocks pre-confirmation helper for GIWA Sepolia.
 * Polls the flashblocks RPC at high frequency after a tx is sent; when the
 * receipt lands there within ~1.5s of submission we treat it as a
 * flashblock (<1s) pre-confirmation.
 */
const FLASHBLOCKS_RPC = "https://sepolia-rpc-flashblocks.giwa.io";

export type ConfirmationResult = {
  confirmed: boolean;
  elapsedMs: number | null;
  flashblock: boolean;
};

async function rpc(method: string, params: unknown[]): Promise<unknown> {
  const res = await fetch(FLASHBLOCKS_RPC, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  const json = (await res.json()) as { result?: unknown; error?: unknown };
  if (json.error) throw new Error(JSON.stringify(json.error));
  return json.result ?? null;
}

export async function confirmViaFlashblocks(
  txHash: `0x${string}`,
  timeoutMs = 60_000,
  intervalMs = 100,
): Promise<ConfirmationResult> {
  const t0 = Date.now();
  const deadline = t0 + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const receipt = (await rpc("eth_getTransactionReceipt", [txHash])) as {
        status?: string;
      } | null;
      if (receipt && receipt.status === "0x1") {
        const elapsedMs = Date.now() - t0;
        return { confirmed: true, elapsedMs, flashblock: elapsedMs < 1500 };
      }
      if (receipt && receipt.status === "0x0") {
        return { confirmed: false, elapsedMs: null, flashblock: false };
      }
    } catch {
      // transient RPC error — keep polling until deadline
    }
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  return { confirmed: false, elapsedMs: null, flashblock: false };
}
