# Skill: Agent Reputation & Validation

Implement reputation systems and validation workflows for AI agents.

## What You Will Learn

- Query on-chain reputation scores
- Submit and track validations
- Display trust metrics
- Handle reputation-based decisions

## Reputation Score Calculation

```javascript
// Reputation is calculated from:
// 1. Validation results (pass/fail history)
// 2. User feedback (1-5 star ratings)
// 3. Age and activity metrics

function calculateTrustScore(agent) {
  const weights = {
    validation: 0.4,    // 40% - task validation history
    feedback: 0.3,      // 30% - user ratings
    activity: 0.2,      // 20% - recent activity
    age: 0.1,           // 10% - time since registration
  };

  const scores = {
    validation: agent.validationPassRate * 100,
    feedback: (agent.averageRating / 5) * 100,
    activity: calculateActivityScore(agent.lastActionTimestamp),
    age: calculateAgeScore(agent.registrationTimestamp),
  };

  return Object.entries(weights).reduce((total, [key, weight]) => {
    return total + (scores[key] * weight);
  }, 0);
}

function calculateActivityScore(lastAction) {
  const hoursSince = (Date.now() - lastAction) / (1000 * 60 * 60);
  if (hoursSince < 1) return 100;
  if (hoursSince < 24) return 90;
  if (hoursSince < 168) return 70; // 1 week
  if (hoursSince < 720) return 50; // 30 days
  return 20;
}
```

## Core Pattern: Submit Validation

```javascript
const VALIDATION_ABI = [
  "function validate(uint256 agentId, bytes32 taskHash, bool passed, string details)",
  "event Validated(uint256 indexed agentId, bytes32 taskHash, bool passed, string details)",
];

async function submitValidation(signer, agentId, task, passed, details) {
  const validation = new ethers.Contract(
    CONTRACTS.VALIDATION_REGISTRY,
    VALIDATION_ABI,
    signer
  );

  // Create deterministic task hash
  const taskHash = ethers.keccak256(
    ethers.toUtf8Bytes(JSON.stringify(task))
  );

  const tx = await validation.validate(agentId, taskHash, passed, details);
  const receipt = await tx.wait();

  return {
    transactionHash: receipt.hash,
    agentId,
    taskHash,
    passed,
  };
}
```

## Core Pattern: Query Validation History

```javascript
async function getValidationHistory(agentId, limit = 20) {
  const provider = new ethers.JsonRpcProvider(BASE_SEPOLIA_RPC);
  const validation = new ethers.Contract(
    CONTRACTS.VALIDATION_REGISTRY,
    VALIDATION_ABI,
    provider
  );

  const filter = validation.filters.Validated(agentId);
  const events = await validation.queryFilter(filter, -10000); // Last 10k blocks

  return events
    .slice(-limit)
    .map(e => ({
      taskHash: e.args.taskHash,
      passed: e.args.passed,
      details: e.args.details,
      blockNumber: e.blockNumber,
      timestamp: null, // Fetch separately if needed
    }))
    .reverse();
}
```

## Core Pattern: Submit Feedback

```javascript
const FEEDBACK_ABI = [
  "function submitFeedback(uint256 agentId, uint8 rating, string comment)",
  "function getFeedbackCount(uint256 agentId) view returns (uint256)",
  "function getAverageRating(uint256 agentId) view returns (uint256)",
];

async function submitFeedback(signer, agentId, rating, comment) {
  if (rating < 1 || rating > 5) {
    throw new Error("Rating must be between 1 and 5");
  }

  const reputation = new ethers.Contract(
    CONTRACTS.REPUTATION_REGISTRY,
    FEEDBACK_ABI,
    signer
  );

  const tx = await reputation.submitFeedback(agentId, rating, comment);
  await tx.wait();

  return { success: true, agentId, rating };
}
```

## Reputation Display Components

```jsx
function ReputationBadge({ score }) {
  const getColor = (score) => {
    if (score >= 80) return "text-green-500";
    if (score >= 60) return "text-yellow-500";
    if (score >= 40) return "text-orange-500";
    return "text-red-500";
  };

  return (
    <div className="text-right">
      <div className={`text-xl font-bold ${getColor(score)}`}>
        {score.toFixed(0)}
      </div>
      <div className="text-xs text-gray-500">reputation</div>
    </div>
  );
}

function TrustIndicator({ agent }) {
  const trust = calculateTrustScore(agent);
  
  const levels = [
    { min: 90, label: "Highly Trusted", color: "bg-green-500" },
    { min: 70, label: "Trusted", color: "bg-blue-500" },
    { min: 50, label: "Moderate", color: "bg-yellow-500" },
    { min: 30, label: "Low Trust", color: "bg-orange-500" },
    { min: 0, label: "Unverified", color: "bg-gray-500" },
  ];

  const level = levels.find(l => trust >= l.min);

  return (
    <div className="flex items-center gap-2">
      <div className={`w-2 h-2 rounded-full ${level.color}`} />
      <span className="text-sm">{level.label}</span>
    </div>
  );
}
```

## Validation History Component

```jsx
function ValidationHistory({ agentId }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getValidationHistory(agentId).then(h => {
      setHistory(h);
      setLoading(false);
    });
  }, [agentId]);

  if (loading) return <Skeleton />;

  const passRate = history.length > 0
    ? (history.filter(v => v.passed).length / history.length * 100).toFixed(0)
    : 0;

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <h4 className="font-medium">Validation History</h4>
        <span className="text-sm text-gray-500">{passRate}% pass rate</span>
      </div>
      
      {history.map((v, i) => (
        <div key={i} className="flex items-center gap-2 text-sm">
          {v.passed 
            ? <span className="text-green-500">✓</span>
            : <span className="text-red-500">✗</span>
          }
          <span className="text-gray-400 truncate">{v.details}</span>
        </div>
      ))}
    </div>
  );
}
```

## Reputation-Based Decisions

```javascript
function shouldTrustAgent(agent, threshold = 70) {
  const trust = calculateTrustScore(agent);
  
  return {
    trusted: trust >= threshold,
    score: trust,
    reasons: getTrustReasons(agent, trust),
  };
}

function getTrustReasons(agent, trust) {
  const reasons = [];
  
  if (agent.validationPassRate > 0.9) {
    reasons.push("✓ High validation pass rate");
  }
  if (agent.averageRating >= 4) {
    reasons.push("✓ Positive user feedback");
  }
  if (agent.proof) {
    reasons.push("✓ Verified Demos identity");
  }
  if (trust < 50) {
    reasons.push("⚠ Limited track record");
  }
  
  return reasons;
}
```

## When to Use This Skill

- Building agent selection workflows
- Implementing trust gates for automation
- Displaying agent credibility to users
- Creating feedback collection systems
