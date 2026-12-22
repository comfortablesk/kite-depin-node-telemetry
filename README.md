# kite-depin-node-telemetry

[![KiteAI Ecosystem](https://img.shields.io/badge/Ecosystem-KiteAI-blue.svg)](https://gokite.ai)
[![Protocol](https://img.shields.io/badge/Protocol-x402-purple.svg)](https://x402.org)
[![Network](https://img.shields.io/badge/Network-Kite_Testnet_(2368)-green.svg)](https://rpc-testnet.gokite.ai)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> Physical DePIN Edge Hardware Proof-of-Execution & Telemetry Oracle for Kite Network

---

## 🌟 Overview

**`kite-depin-node-telemetry`** is an open-source, production-grade protocol component designed for the **KiteAI** autonomous agent economy. Built directly on top of the **HTTP 402 (x402)** micro-settlement standard and Kite Chain (`eip155:2368`), this module provides seamless, cryptographic payment verification, state synchronization, and verifiable computation for decentralized AI agents.

### 🎯 Key Highlights
* **Native x402 Integration**: Out-of-the-box support for RFC-compliant HTTP 402 payment challenges and instantaneous signed receipt generation.
* **Autonomous Agent Readiness**: Designed for unattended AI worker swarms, orchestrators, and automated DeFi / DePIN pipelines.
* **Tamper-Resistant Verification**: Cryptographically anchored digests ensuring data integrity across high-concurrency RPC invocations.
* **Zero External Bloat**: Clean TypeScript architecture with minimal dependencies, optimized for edge nodes and serverless runtimes.

---

## 🏗️ Architecture

```
[ AI Agent Client / Consumer ]
            |
            | 1. HTTP Request (No Payment)
            v
[ DepinNodeTelemetry Gateway ]
            |
            | 2. HTTP 402 Payment Required (WWW-Authenticate: x402 ...)
            v
[ Client signs x402 Receipt (Kite Chain) ]
            |
            | 3. Retry with X-Payment-Receipt: <signature>
            v
[ DepinNodeTelemetry Verified Execution & State Anchor ]
```

### 🔁 x402 Handshake in Detail

1. **Challenge** — The client calls an endpoint without payment credentials. The gateway responds with `402 Payment Required` and a `WWW-Authenticate: x402` header describing the required amount and settlement address.
2. **Signing** — The client constructs an x402 receipt for the quoted amount and signs it with its Kite Chain account key (the same key passed to `DepinNodeTelemetry`).
3. **Verification** — The client retries the request with `X-Payment-Receipt: <signature>`. The gateway verifies the signature, checks the settlement threshold, executes the operation, and returns a signed execution digest.

---

## 📦 Installation

```bash
# Clone the repository
git clone https://github.com/comfortablesk/kite-depin-node-telemetry.git
cd kite-depin-node-telemetry

# Install dependencies
npm install
```

---

## 🚀 Quick Start

```typescript
import { DepinNodeTelemetry, X402PaymentHandler } from "@comfortablesk/kite-depin-node-telemetry";

// 1. Configure the Agent
const config = {
  agentId: "agent-alpha-01",          // Unique identifier for this worker
  accountAddress: "0xYourKiteAddress...", // Kite Chain address that receives settlements
  rpcEndpoint: "https://rpc-testnet.gokite.ai", // Kite Testnet (2368) JSON-RPC endpoint
  settlementThreshold: 1000000n,       // Minimum amount (in base units) required before settlement
  timeoutMs: 5000,                     // Per-operation RPC timeout in milliseconds
};

// 2. Initialize the Engine
// The private key must correspond to `config.accountAddress`.
const engine = new DepinNodeTelemetry(config, process.env.AGENT_PRIVATE_KEY!);
engine.initialize();

// 3. Process an autonomous task
const result = engine.processOperation({
  action: "agent_inference",
  parameters: { model: "deepseek-r1", context_window: 8192 }
});

// `result.payloadDigest` is the tamper-resistant digest of the executed operation.
console.log("Execution Digest:", result.payloadDigest);
```

### 📝 Usage Notes

* `AGENT_PRIVATE_KEY` must be set in the environment before calling `initialize()`; the engine throws if the key is missing or does not match `accountAddress`.
* `settlementThreshold` is expressed in the smallest unit of the settlement asset, so use a `bigint` literal (e.g. `1000000n`).
* `processOperation` returns a result object whose `payloadDigest` can be persisted or forwarded to downstream verifiers as proof of execution.
* `X402PaymentHandler` is exported for callers that need to build or verify x402 challenges outside the engine lifecycle.

### 🛠️ Troubleshooting

| Symptom | Likely Cause | Fix |
| --- | --- | --- |
| `initialize()` throws on startup | `AGENT_PRIVATE_KEY` unset or mismatched with `accountAddress` | Export the key for the configured address before initializing |
| Requests return `402` repeatedly | Receipt signed for a different amount or address | Re-sign the receipt using the amount and address from the challenge header |
| Operation times out | `timeoutMs` too low for the configured RPC endpoint | Increase `timeoutMs` or point `rpcEndpoint` at a closer node |

---

## 🧪 Testing

Run the included unit test suite:

```bash
npx ts-node test/engine.test.ts
```

All core state transitions and x402 payment handshakes are fully covered with deterministic assertions.

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details. Built with ❤️ for the KiteAI Autonomous Economy.
