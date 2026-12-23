import assert from "assert";
import { DepinNodeTelemetry } from "../src/core/engine";
import { X402PaymentHandler } from "../src/x402/client";
import { X402PaymentRequirement } from "../src/types";

function assertPendingOperation(op: { status: string; id: string }): void {
  assert.strictEqual(op.status, "PENDING");
  assert.ok(op.id.startsWith("op_"));
}

function assertVerifiedOperation(op: { status: string }): void {
  assert.strictEqual(op.status, "VERIFIED");
}

function assertReceiptMatchesRequirement(
  receipt: { payer: string },
  requirement: X402PaymentRequirement,
  handler: X402PaymentHandler,
  expectedPayer: string,
): void {
  assert.strictEqual(receipt.payer, expectedPayer);
  assert.ok(handler.verifyReceipt(receipt, requirement));
}

function runTests() {
  console.log("Running test suite for kite-depin-node-telemetry...");

  const config = {
    agentId: "test-agent-001",
    accountAddress: "0x1111111111111111111111111111111111111111",
    rpcEndpoint: "https://rpc-testnet.gokite.ai",
    settlementThreshold: 1000000n,
    timeoutMs: 5000,
  };

  const engine = new DepinNodeTelemetry(config, "mock-private-key-12345");
  engine.initialize();

  // Test 1: Operation processing
  const op = engine.processOperation({ action: "test_inference", query: "kite-protocol" });
  assertPendingOperation(op);

  // Test 2: x402 receipt generation & verification
  const handler = new X402PaymentHandler("test-key", config.accountAddress);
  const requirement: X402PaymentRequirement = {
    scheme: "x402",
    network: "kite-testnet",
    chainId: 2368,
    payee: "0x2222222222222222222222222222222222222222",
    amount: 500000n,
    tokenAddress: "0x0000000000000000000000000000000000000000",
    nonce: "nonce-9988",
    expiry: Date.now() + 60000,
  };

  const receipt = handler.generateReceipt(requirement);
  assertReceiptMatchesRequirement(receipt, requirement, handler, config.accountAddress);

  // Test 3: Verified operation processing
  const verifiedOp = engine.processOperation({ action: "paid_execution" }, receipt);
  assertVerifiedOperation(verifiedOp);

  const stats = engine.getStats();
  assert.strictEqual(stats.totalRecords, 2);
  assert.strictEqual(stats.verifiedCount, 1);
  console.log(
    `Stats check passed: totalRecords=${stats.totalRecords}, verifiedCount=${stats.verifiedCount}`,
  );

  console.log("✅ All kite-depin-node-telemetry test assertions passed successfully!");
}

runTests();
