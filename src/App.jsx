import { useState, useEffect } from "react";
import { ethers } from "ethers";

// ERC-8004 Contract on Base Sepolia
const IDENTITY_REGISTRY = "0x8004AA63c570c570eBF15376c0dB199918BFe9Fb";
const BASE_SEPOLIA_RPC = "https://sepolia.base.org";

// IPFS gateways for metadata
const IPFS_GATEWAYS = [
  "https://ipfs.io/ipfs/",
  "https://cloudflare-ipfs.com/ipfs/",
  "https://gateway.pinata.cloud/ipfs/",
];

// Mock agents for demonstration (replace with real contract calls)
const MOCK_AGENTS = [
  {
    tokenId: 1,
    name: "OracleBot",
    description: "Price feed oracle for DeFi protocols",
    type: "price-oracle",
    owner: "0x742d35Cc6634C0532925a3b844Bc9e7595f4e123",
    chains: ["ethereum", "polygon", "base"],
    reputation: 92,
    validations: 156,
    verified: true,
  },
  {
    tokenId: 2,
    name: "TradeAssist",
    description: "Automated trading assistant with risk management",
    type: "trading-agent",
    owner: "0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063",
    chains: ["ethereum", "arbitrum"],
    reputation: 78,
    validations: 89,
    verified: true,
  },
  {
    tokenId: 3,
    name: "ContentCurator",
    description: "AI-powered content aggregation and curation",
    type: "content-agent",
    owner: "0x1234567890123456789012345678901234567890",
    chains: ["ethereum"],
    reputation: 65,
    validations: 34,
    verified: false,
  },
  {
    tokenId: 4,
    name: "BridgeGuard",
    description: "Cross-chain bridge security monitor",
    type: "security-agent",
    owner: "0xabcdef1234567890abcdef1234567890abcdef12",
    chains: ["ethereum", "polygon", "solana"],
    reputation: 95,
    validations: 203,
    verified: true,
  },
  {
    tokenId: 5,
    name: "DataIndexer",
    description: "Blockchain data indexing and query service",
    type: "data-agent",
    owner: "0x9876543210987654321098765432109876543210",
    chains: ["ethereum", "base", "optimism"],
    reputation: 71,
    validations: 67,
    verified: true,
  },
];

const AGENT_TYPES = [
  { value: "all", label: "All Types" },
  { value: "price-oracle", label: "Price Oracle" },
  { value: "trading-agent", label: "Trading Agent" },
  { value: "content-agent", label: "Content Agent" },
  { value: "security-agent", label: "Security Agent" },
  { value: "data-agent", label: "Data Agent" },
];

function App() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState(null);

  useEffect(() => {
    loadAgents();
  }, []);

  async function loadAgents() {
    setLoading(true);
    try {
      // In production, fetch from ERC-8004 contract
      // const provider = new ethers.JsonRpcProvider(BASE_SEPOLIA_RPC);
      // const contract = new ethers.Contract(IDENTITY_REGISTRY, ABI, provider);
      // const totalSupply = await contract.totalSupply();
      // ... fetch each agent
      
      // For demo, use mock data
      await new Promise(r => setTimeout(r, 1000));
      setAgents(MOCK_AGENTS);
    } catch (err) {
      console.error("Failed to load agents:", err);
    } finally {
      setLoading(false);
    }
  }

  const filteredAgents = agents.filter(agent => {
    const matchesSearch = !search || 
      agent.name.toLowerCase().includes(search.toLowerCase()) ||
      agent.description.toLowerCase().includes(search.toLowerCase());
    const matchesType = typeFilter === "all" || agent.type === typeFilter;
    const matchesVerified = !verifiedOnly || agent.verified;
    return matchesSearch && matchesType && matchesVerified;
  });

  return (
    <div className="min-h-screen bg-demos-dark">
      {/* Header */}
      <header className="border-b border-white/10 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-demos-blue to-demos-cyan rounded-lg" />
            <h1 className="text-xl font-semibold">Agent Directory</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">{agents.length} agents indexed</span>
            <a 
              href="https://sepolia.basescan.org/address/0x8004AA63c570c570eBF15376c0dB199918BFe9Fb"
              target="_blank"
              className="text-sm text-demos-blue hover:underline"
            >
              View Contract ↗
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Hero */}
        <div className="text-center mb-10">
          <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-demos-cyan via-demos-blue to-demos-magenta bg-clip-text text-transparent">
            Discover Verified AI Agents
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Browse the ERC-8004 agent registry. Find trusted, verified AI agents 
            with on-chain reputation and cross-chain capabilities.
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white/5 rounded-2xl p-6 mb-8 border border-white/10">
          <div className="flex flex-wrap gap-4 items-center">
            {/* Search */}
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search agents..."
              className="flex-1 min-w-[200px] bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-demos-blue"
            />
            
            {/* Type Filter */}
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-demos-blue"
            >
              {AGENT_TYPES.map(t => (
                <option key={t.value} value={t.value} className="bg-gray-900">{t.label}</option>
              ))}
            </select>

            {/* Verified Filter */}
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="w-4 h-4 rounded border-white/20 bg-white/5 text-demos-blue focus:ring-demos-blue"
              />
              <span className="text-sm text-gray-300">Verified only</span>
            </label>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center py-20">
            <div className="flex items-center gap-3 text-gray-400">
              <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Loading agents from registry...
            </div>
          </div>
        )}

        {/* Agent Grid */}
        {!loading && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAgents.map(agent => (
              <AgentCard 
                key={agent.tokenId} 
                agent={agent} 
                onClick={() => setSelectedAgent(agent)}
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredAgents.length === 0 && (
          <div className="text-center py-20">
            <div className="text-4xl mb-3">🤖</div>
            <h3 className="text-lg font-semibold mb-2">No agents found</h3>
            <p className="text-gray-400">Try adjusting your search or filters</p>
          </div>
        )}
      </main>

      {/* Agent Detail Modal */}
      {selectedAgent && (
        <AgentModal agent={selectedAgent} onClose={() => setSelectedAgent(null)} />
      )}

      {/* Footer */}
      <footer className="border-t border-white/10 px-6 py-4 mt-12">
        <div className="max-w-6xl mx-auto text-center text-sm text-gray-500">
          Powered by <a href="https://demos.sh" className="text-demos-blue hover:underline">Demos Network</a> · 
          ERC-8004 Agent Identity Registry on <a href="https://base.org" className="text-demos-cyan hover:underline">Base Sepolia</a>
        </div>
      </footer>
    </div>
  );
}

function AgentCard({ agent, onClick }) {
  return (
    <div 
      onClick={onClick}
      className="bg-white/5 rounded-2xl p-5 border border-white/10 hover:border-demos-blue/50 transition-colors cursor-pointer"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-demos-blue to-demos-magenta rounded-xl flex items-center justify-center text-lg">
            🤖
          </div>
          <div>
            <h3 className="font-semibold flex items-center gap-2">
              {agent.name}
              {agent.verified && <span className="text-green-500 text-sm">✓</span>}
            </h3>
            <span className="text-xs text-gray-500 capitalize">{agent.type.replace("-", " ")}</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-lg font-bold text-demos-cyan">{agent.reputation}</div>
          <div className="text-xs text-gray-500">reputation</div>
        </div>
      </div>
      
      <p className="text-sm text-gray-400 mb-4 line-clamp-2">{agent.description}</p>
      
      <div className="flex items-center justify-between">
        <div className="flex gap-1">
          {agent.chains.slice(0, 3).map(chain => (
            <ChainBadge key={chain} chain={chain} />
          ))}
          {agent.chains.length > 3 && (
            <span className="text-xs text-gray-500">+{agent.chains.length - 3}</span>
          )}
        </div>
        <span className="text-xs text-gray-500">{agent.validations} validations</span>
      </div>
    </div>
  );
}

function AgentModal({ agent, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50" onClick={onClose}>
      <div className="bg-gray-900 rounded-2xl p-6 max-w-lg w-full border border-white/10" onClick={e => e.stopPropagation()}>
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-demos-blue to-demos-magenta rounded-xl flex items-center justify-center text-2xl">
              🤖
            </div>
            <div>
              <h3 className="text-xl font-bold flex items-center gap-2">
                {agent.name}
                {agent.verified && <span className="text-green-500">✓</span>}
              </h3>
              <span className="text-sm text-gray-500 capitalize">{agent.type.replace("-", " ")}</span>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white text-2xl">&times;</button>
        </div>

        <p className="text-gray-300 mb-6">{agent.description}</p>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-white/5 rounded-xl p-4">
            <div className="text-2xl font-bold text-demos-cyan">{agent.reputation}</div>
            <div className="text-xs text-gray-500">Reputation Score</div>
          </div>
          <div className="bg-white/5 rounded-xl p-4">
            <div className="text-2xl font-bold text-demos-magenta">{agent.validations}</div>
            <div className="text-xs text-gray-500">Validations</div>
          </div>
        </div>

        <div className="mb-6">
          <h4 className="text-sm text-gray-500 mb-2">Supported Chains</h4>
          <div className="flex flex-wrap gap-2">
            {agent.chains.map(chain => (
              <ChainBadge key={chain} chain={chain} large />
            ))}
          </div>
        </div>

        <div className="mb-6">
          <h4 className="text-sm text-gray-500 mb-2">Owner</h4>
          <code className="text-xs text-demos-cyan">{agent.owner}</code>
        </div>

        <div className="flex gap-3">
          <a 
            href={`https://sepolia.basescan.org/nft/${IDENTITY_REGISTRY}/${agent.tokenId}`}
            target="_blank"
            className="flex-1 bg-demos-blue hover:bg-demos-blue/80 text-center py-2.5 rounded-xl font-medium transition-colors"
          >
            View on BaseScan ↗
          </a>
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-white/10 hover:bg-white/20 rounded-xl font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function ChainBadge({ chain, large }) {
  const colors = {
    ethereum: "bg-blue-500/20 text-blue-400",
    polygon: "bg-purple-500/20 text-purple-400",
    solana: "bg-green-500/20 text-green-400",
    base: "bg-blue-600/20 text-blue-300",
    arbitrum: "bg-sky-500/20 text-sky-400",
    optimism: "bg-red-500/20 text-red-400",
  };
  
  return (
    <span className={`${colors[chain] || "bg-gray-500/20 text-gray-400"} ${large ? "px-3 py-1.5" : "px-2 py-1"} rounded-full text-xs capitalize`}>
      {chain}
    </span>
  );
}

export default App;
