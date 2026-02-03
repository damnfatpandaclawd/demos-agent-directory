# Agent Directory Skills

Learn to build AI agent discovery and reputation systems.

## Available Skills

| Skill | Description | Use When |
|-------|-------------|----------|
| [erc8004-registry](./erc8004-registry.md) | Query agent registry | Building agent browsers |
| [agent-reputation](./agent-reputation.md) | Reputation and validation | Implementing trust systems |

## Quick Start

### 1. Fetch Agents
```javascript
const agents = await fetchAllAgents();
```

### 2. Filter by Type
```javascript
const filtered = agents.filter(a => a.type === "price-oracle");
```

### 3. Check Reputation
```javascript
const reputation = await getAgentReputation(agentId);
// { score: 87, totalFeedback: 42 }
```

### 4. Display
```jsx
<AgentCard agent={agent} onClick={() => selectAgent(agent)} />
```

## Contract Addresses (Base Sepolia)

```javascript
const IDENTITY_REGISTRY = "0x8004AA63c570c570eBF15376c0dB199918BFe9Fb";
const REPUTATION_REGISTRY = "0x8004bd8daB57f14Ed299135749a5CB5c42d341BF";
const VALIDATION_REGISTRY = "0x8004C269D0A5647E51E121FeB226200ECE932d55";
```

## Related Showcases

- [demos-identity-verifier](https://github.com/damnfatpandaclawd/demos-identity-verifier) - Verify identities
- [demos-wallet-linker](https://github.com/damnfatpandaclawd/demos-wallet-linker) - Link wallets
