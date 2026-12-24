/**
 * Core Type Definitions for kite-depin-node-telemetry
 * Compatible with KiteAI x402 Protocol Specifications (eip155:2368)
 */

/**
 * Payment requirement issued by a payee to authorize an x402 settlement.
 *
 * Mirrors the x402 `PaymentRequirement` payload exchanged between the DePIN
 * edge node and the Kite Network settlement oracle.
 */
export interface X402PaymentRequirement {
  /** Payment scheme identifier; always `"x402"` for KiteAI-compatible flows. */
  scheme: "x402";
  /** Target Kite network identifier. */
  network: "kite-testnet" | "kite-mainnet";
  /** EIP-155 chain ID; `2368` for Kite Testnet (eip155:2368). */
  chainId: number; // 2368 for Kite Testnet
  /** Address that will receive the settled funds. */
  payee: string;
  /** Amount to be paid, denominated in the smallest unit of `tokenAddress`. */
  amount: bigint;
  /** ERC-20 token contract address used for settlement. */
  tokenAddress: string;
  /** Unique nonce preventing replay of this payment requirement. */
  nonce: string;
  /** Unix epoch timestamp (milliseconds) after which the requirement is invalid. */
  expiry: number;
}

/**
 * Signed proof that a payment requirement was fulfilled on-chain.
 *
 * Produced by the payer and attached to an {@link ExecutionRecord} once the
 * x402 settlement transaction has been broadcast.
 */
export interface X402Receipt {
  /** Unique identifier for this receipt. */
  receiptId: string;
  /** Address of the account that funded the payment. */
  payer: string;
  /** Address of the account that received the payment. */
  payee: string;
  /** Settled amount, denominated in the smallest unit of the settlement token. */
  amount: bigint;
  /** Cryptographic signature over the receipt payload, used for verification. */
  signature: string;
  /** Unix epoch timestamp (milliseconds) at which the receipt was created. */
  timestamp: number;
  /** Optional block number in which the settlement transaction was included. */
  blockNumber?: number;
}

/**
 * Runtime configuration for a DePIN edge node agent.
 */
export interface AgentConfig {
  /** Stable identifier for the agent within the Kite Network. */
  agentId: string;
  /** On-chain account address used by the agent for settlement. */
  accountAddress: string;
  /** JSON-RPC endpoint used to submit and query settlement transactions. */
  rpcEndpoint: string;
  /** Minimum accumulated amount (in smallest token units) before settlement is triggered. */
  settlementThreshold: bigint;
  /** Maximum time (milliseconds) to wait for an operation before timing out. */
  timeoutMs: number;
}

/**
 * Record of a single proof-of-execution submitted by the edge node.
 */
export interface ExecutionRecord {
  /** Unique identifier for this execution record. */
  id: string;
  /** Current verification lifecycle state of the record. */
  status: "PENDING" | "VERIFIED" | "FAILED";
  /** Unix epoch timestamp (milliseconds) at which the execution was recorded. */
  timestamp: number;
  /** Digest (e.g. hash) of the execution payload used for integrity checks. */
  payloadDigest: string;
  /** Settlement receipt attached once the execution has been paid for. */
  receipt?: X402Receipt;
}
