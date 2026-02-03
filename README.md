# Demos Agent Directory

Browse and discover verified AI agents registered on the ERC-8004 registry.

\![Demos Agent Directory](https://demos.sh/assets/agent-directory-preview.png)

## Features

- **Agent Discovery** - Browse all registered AI agents
- **Search & Filter** - Find agents by name, type, or verification status
- **Reputation Scores** - View on-chain trust metrics and validation history
- **Multi-chain Support** - See which chains each agent supports
- **Contract Integration** - Direct links to BaseScan for on-chain verification

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## How It Works

1. **Connect to Base Sepolia** - Reads from ERC-8004 Identity Registry
2. **Fetch Agent Metadata** - Retrieves IPFS metadata for each registered agent
3. **Display Directory** - Shows searchable, filterable agent listings
4. **View Details** - Click any agent for full information and BaseScan links

## ERC-8004 Registry

| Network | Contract Address |
|---------|-----------------|
| Base Sepolia | `0x8004AA63c570c570eBF15376c0dB199918BFe9Fb` |

## Agent Types

- **Price Oracle** - DeFi price feed agents
- **Trading Agent** - Automated trading assistants
- **Content Agent** - Content curation and aggregation
- **Security Agent** - Security monitoring and alerts
- **Data Agent** - Blockchain data indexing

## Tech Stack

- **React 18** + **Vite** - Fast development and builds
- **Tailwind CSS** - Utility-first styling with Demos brand colors
- **ethers.js** - ERC-8004 contract interaction
- **IPFS** - Decentralized metadata storage

## Environment Variables

```env
VITE_BASE_SEPOLIA_RPC=https://sepolia.base.org
VITE_IDENTITY_REGISTRY=0x8004AA63c570c570eBF15376c0dB199918BFe9Fb
```

## Related Projects

- [Demos Identity Verifier](https://github.com/damnfatpandaclawd/demos-identity-verifier) - Verify cross-chain identities
- [Demos Wallet Linker](https://github.com/damnfatpandaclawd/demos-wallet-linker) - Link wallets to Demos identity

## License

MIT
