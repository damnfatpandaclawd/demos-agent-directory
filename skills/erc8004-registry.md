# Skill: ERC-8004 Agent Registry Integration

Query and display AI agents registered on the ERC-8004 Identity Registry.

## What You Will Learn

- Connect to ERC-8004 contract on Base Sepolia
- Fetch agent metadata from IPFS
- Display agent listings with reputation
- Handle pagination and caching

## Contract Addresses

```javascript
const CONTRACTS = {
  IDENTITY_REGISTRY: "0x8004AA63c570c570eBF15376c0dB199918BFe9Fb",
  REPUTATION_REGISTRY: "0x8004bd8daB57f14Ed299135749a5CB5c42d341BF",
  VALIDATION_REGISTRY: "0x8004C269D0A5647E51E121FeB226200ECE932d55",
};

const BASE_SEPOLIA_RPC = "https://sepolia.base.org";
```

## Core Pattern: Fetch All Agents

```javascript
import { ethers } from "ethers";

const REGISTRY_ABI = [
  "function totalSupply() view returns (uint256)",
  "function tokenURI(uint256 tokenId) view returns (string)",
  "function ownerOf(uint256 tokenId) view returns (address)",
];

async function fetchAllAgents() {
  const provider = new ethers.JsonRpcProvider(BASE_SEPOLIA_RPC);
  const registry = new ethers.Contract(
    CONTRACTS.IDENTITY_REGISTRY,
    REGISTRY_ABI,
    provider
  );

  const totalSupply = await registry.totalSupply();
  const agents = [];

  // Fetch in batches to avoid rate limits
  const BATCH_SIZE = 5;
  
  for (let i = 0; i < totalSupply; i += BATCH_SIZE) {
    const batch = [];
    for (let j = i; j < Math.min(i + BATCH_SIZE, totalSupply); j++) {
      batch.push(fetchAgent(registry, j));
    }
    
    const results = await Promise.allSettled(batch);
    results.forEach(r => {
      if (r.status === "fulfilled" && r.value) {
        agents.push(r.value);
      }
    });
    
    // Rate limit delay
    await new Promise(r => setTimeout(r, 100));
  }

  return agents;
}

async function fetchAgent(registry, tokenId) {
  const [tokenURI, owner] = await Promise.all([
    registry.tokenURI(tokenId),
    registry.ownerOf(tokenId),
  ]);

  const metadata = await fetchIPFSMetadata(tokenURI);
  
  return {
    tokenId,
    owner,
    ...metadata,
  };
}
```

## Core Pattern: IPFS Metadata Fetching

```javascript
const IPFS_GATEWAYS = [
  "https://ipfs.io/ipfs/",
  "https://cloudflare-ipfs.com/ipfs/",
  "https://gateway.pinata.cloud/ipfs/",
  "https://w3s.link/ipfs/",
];

async function fetchIPFSMetadata(tokenURI) {
  // Handle ipfs:// URIs
  let url = tokenURI;
  if (tokenURI.startsWith("ipfs://")) {
    const hash = tokenURI.replace("ipfs://", "");
    url = await tryGateways(hash);
  }

  const response = await fetch(url);
  return response.json();
}

async function tryGateways(hash) {
  for (const gateway of IPFS_GATEWAYS) {
    try {
      const response = await fetch(`${gateway}${hash}`, {
        signal: AbortSignal.timeout(10000),
      });
      if (response.ok) return `${gateway}${hash}`;
    } catch {
      continue;
    }
  }
  throw new Error("All IPFS gateways failed");
}
```

## Agent Metadata Schema

```typescript
interface AgentMetadata {
  name: string;
  description: string;
  image: string;
  external_url?: string;
  attributes: AgentAttribute[];
  proof?: {
    type: "demos-signature";
    demosPublicKey: string;
    signature: string;
  };
}

interface AgentAttribute {
  trait_type: string;
  value: string | number;
}

// Common attributes
const ATTRIBUTE_TYPES = [
  "Agent Type",      // "price-oracle", "trading-agent", etc.
  "Capabilities",    // Comma-separated list
  "Version",         // Semantic version
  "Chain Support",   // "EVM", "Solana", "Multi-chain"
  "Creator",         // Address or name
];

function parseAttributes(attributes) {
  const parsed = {};
  attributes.forEach(attr => {
    parsed[attr.trait_type] = attr.value;
  });
  return parsed;
}
```

## Core Pattern: Reputation Lookup

```javascript
const REPUTATION_ABI = [
  "function getReputation(uint256 agentId) view returns (uint256 score, uint256 count)",
  "event FeedbackSubmitted(uint256 indexed agentId, address indexed from, uint8 rating)",
];

async function getAgentReputation(agentId) {
  const provider = new ethers.JsonRpcProvider(BASE_SEPOLIA_RPC);
  const reputation = new ethers.Contract(
    CONTRACTS.REPUTATION_REGISTRY,
    REPUTATION_ABI,
    provider
  );

  const [score, count] = await reputation.getReputation(agentId);
  
  return {
    score: Number(score) / 100, // 2 decimal precision
    totalFeedback: Number(count),
  };
}
```

## React Hook: useAgents

```javascript
function useAgents() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await fetchAllAgents();
        if (!cancelled) {
          setAgents(data);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
          setLoading(false);
        }
      }
    }

    load();
    return () => { cancelled = true; };
  }, []);

  return { agents, loading, error };
}
```

## Filtering and Search

```javascript
function useFilteredAgents(agents, filters) {
  return useMemo(() => {
    return agents.filter(agent => {
      // Text search
      if (filters.search) {
        const query = filters.search.toLowerCase();
        const matchesName = agent.name?.toLowerCase().includes(query);
        const matchesDesc = agent.description?.toLowerCase().includes(query);
        if (!matchesName && !matchesDesc) return false;
      }

      // Type filter
      if (filters.type && filters.type !== "all") {
        const agentType = agent.attributes?.find(a => a.trait_type === "Agent Type")?.value;
        if (agentType !== filters.type) return false;
      }

      // Verified filter
      if (filters.verifiedOnly && !agent.proof) {
        return false;
      }

      // Chain filter
      if (filters.chain) {
        const chains = agent.attributes?.find(a => a.trait_type === "Chain Support")?.value;
        if (!chains?.includes(filters.chain)) return false;
      }

      return true;
    });
  }, [agents, filters]);
}
```

## Agent Card Component

```jsx
function AgentCard({ agent, onClick }) {
  const attrs = parseAttributes(agent.attributes || []);
  
  return (
    <div 
      onClick={onClick}
      className="p-4 bg-white/5 rounded-xl border border-white/10 hover:border-blue-500/50 cursor-pointer"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <AgentAvatar src={agent.image} name={agent.name} />
          <div>
            <h3 className="font-semibold flex items-center gap-2">
              {agent.name}
              {agent.proof && <VerifiedBadge />}
            </h3>
            <span className="text-xs text-gray-500">{attrs["Agent Type"]}</span>
          </div>
        </div>
        <ReputationBadge score={agent.reputation?.score} />
      </div>
      
      <p className="text-sm text-gray-400 line-clamp-2 mb-3">
        {agent.description}
      </p>
      
      <ChainTags chains={attrs["Chain Support"]?.split(",") || []} />
    </div>
  );
}
```

## Explorer Links

```javascript
function getAgentExplorerUrl(tokenId) {
  return `https://sepolia.basescan.org/nft/${CONTRACTS.IDENTITY_REGISTRY}/${tokenId}`;
}

function getOwnerExplorerUrl(address) {
  return `https://sepolia.basescan.org/address/${address}`;
}
```

## When to Use This Skill

- Building agent marketplaces
- Discovering available AI services
- Implementing agent selection workflows
- Displaying agent reputation and trust metrics
