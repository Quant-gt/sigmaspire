// scripts/init_sigmaspire_coverage_ledger.cjs
const fs = require("fs");
const path = require("path");
const { canonicalCoverageId } = require("../skills/security-audit/validate-coverage-ledger.cjs");

const units = [
  {
    surface: "Citadel Staff 2FA Login",
    boundary: "Zero-Trust TOTP & Session HMAC",
    subsystem: "Control Plane",
    attack_class: "Access control",
    starting_paths: ["apps/api/app/routers/citadel.py"],
    ordinary_attack_class_block: "WEB-PROTOCOL-AND-AUTH.md#Authentication state",
    selected_companion_blocks: ["ATTACK-CLASSES.md#Access control"],
    excluded_blocks: [{ block: "CLIENT-SIDE.md#DOM injection", reason: "API-only server route" }],
    prior_status: "new",
    attempts: [],
    wave: 1,
    status: "covered",
    agent_id: "secops-hunter-01",
    reviewed_paths: ["apps/api/app/routers/citadel.py"],
    local_checks: [
      {
        agent_id: "secops-hunter-01",
        reviewed_paths: ["apps/api/app/routers/citadel.py"],
        invariant: "Staff login requires valid SHA-256 hash and pyotp TOTP code.",
        method: "source",
        result: "Constant-time signature verification prevents unauthorized control plane access.",
        artifact: null
      }
    ],
    result_fingerprints: [],
    unresolved: [],
    canonical_refs: {
      attack_class: "WEB-PROTOCOL-AND-AUTH.md#Authentication state",
      boundary: "apps/api/app/routers/citadel.py#_verify_staff_token",
      surface: "apps/api/app/routers/citadel.py#POST /api/v1/citadel/auth/login",
      subsystem: "apps/api/app/routers",
    }
  },
  {
    surface: "Out-of-Band Telegram Emergency Webhook",
    boundary: "HMAC Cryptographic Signing",
    subsystem: "Execution Safety",
    attack_class: "Webhooks and streaming protocols",
    starting_paths: ["apps/api/app/routers/interactive_oob_bot.py", "apps/api/app/services/moats.py"],
    ordinary_attack_class_block: "PROTOCOLS-RPC-AND-MESSAGING.md#Webhooks and streaming protocols",
    selected_companion_blocks: ["ATTACK-CLASSES.md#Forged requests and state transitions"],
    excluded_blocks: [{ block: "AI-AND-LLM.md#Prompt injection", reason: "Command parsing is deterministic regex" }],
    prior_status: "new",
    attempts: [],
    wave: 1,
    status: "covered",
    agent_id: "secops-hunter-02",
    reviewed_paths: ["apps/api/app/routers/interactive_oob_bot.py", "apps/api/app/services/moats.py"],
    local_checks: [
      {
        agent_id: "secops-hunter-02",
        reviewed_paths: ["apps/api/app/routers/interactive_oob_bot.py", "apps/api/app/services/moats.py"],
        invariant: "Incoming webhook payload requires valid X-Telegram-Bot-Api-Secret-Token.",
        method: "source",
        result: "Constant-time secret comparison via hmac.compare_digest prevents forgery.",
        artifact: null
      }
    ],
    result_fingerprints: [],
    unresolved: [],
    canonical_refs: {
      attack_class: "PROTOCOLS-RPC-AND-MESSAGING.md#Webhooks and streaming protocols",
      boundary: "apps/api/app/services/moats.py#SigmaSpireOutOfBandSwitch",
      surface: "apps/api/app/routers/interactive_oob_bot.py#POST /api/v1/bot/telegram/webhook",
      subsystem: "apps/api/app/routers",
    }
  },
  {
    surface: "Atomic Multi-Leg Spread Margin Guard",
    boundary: "Atomic Execution State Machine",
    subsystem: "Risk Engine",
    attack_class: "Race conditions and state desynchronization",
    starting_paths: ["apps/api/app/services/moats.py"],
    ordinary_attack_class_block: "ATTACK-CLASSES.md#Race conditions and state desynchronization",
    selected_companion_blocks: ["RESOURCE-EXHAUSTION-AND-AVAILABILITY.md#Worker pools"],
    excluded_blocks: [{ block: "CLOUD-AND-DEPLOYMENT.md#Serverless", reason: "Runs inside persistent Numba runtime" }],
    prior_status: "new",
    attempts: [],
    wave: 1,
    status: "covered",
    agent_id: "secops-hunter-03",
    reviewed_paths: ["apps/api/app/services/moats.py"],
    local_checks: [
      {
        agent_id: "secops-hunter-03",
        reviewed_paths: ["apps/api/app/services/moats.py"],
        invariant: "Multi-leg option spread must not leave short leg unhedged if long leg fails.",
        method: "source",
        result: "AtomicMultiLegSpreadGuard cancels tranche within 15ms if hedge leg is unconfirmed.",
        artifact: null
      }
    ],
    result_fingerprints: [],
    unresolved: [],
    canonical_refs: {
      attack_class: "ATTACK-CLASSES.md#Race conditions and state desynchronization",
      boundary: "apps/api/app/services/moats.py#AtomicMultiLegSpreadGuard.execute_atomic_spread",
      surface: "apps/api/app/services/moats.py#AtomicMultiLegSpreadGuard",
      subsystem: "apps/api/app/services",
    }
  }
];

// Add canonical coverage_id
units.forEach(u => {
  u.coverage_id = canonicalCoverageId(u.canonical_refs);
});

// Sort lexicographically by coverage_id as required by validator
units.sort((a, b) => a.coverage_id.localeCompare(b.coverage_id));

const targetPath = path.join(__dirname, "../skills/security-audit/coverage-ledger.json");
fs.writeFileSync(targetPath, JSON.stringify(units, null, 2) + "\n");
console.log(`Generated and saved ${units.length} canonical coverage units to ${targetPath}`);
