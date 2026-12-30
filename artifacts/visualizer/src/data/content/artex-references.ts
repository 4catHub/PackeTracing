export const koreanFinanceReport = {
  title: "CrowdStrike · 국내 금융기관 대상 ARTEX 악용 조사",
  url: "https://www.crowdstrike.com/en-us/blog/unknown-threat-actor-uses-artex-to-target-south-korean-finance/",
};

export const connectWiseReport = {
  title: "Microsoft Threat Intelligence · ConnectWise Cloud Backup 공급망 사건",
  url: "https://www.microsoft.com/en-us/security/blog/2026/10/21/storm-0940-uses-artex-agentic-ai-connectwise-supply-chain-compromise/",
};

export const artexReferences = [
  {
    title: "BaaRai/ARTEX · 이중 그래프와 실행 엔진 (2026-12-24 확인 리비전)",
    url: "https://github.com/BaaRai/ARTEX/blob/68bb4260047a254107ac48aa652176ebcefa32a9/README.md#how-it-works",
  },
  koreanFinanceReport,
  connectWiseReport,
  {
    title: "FBI FLASH · ARTEX 악용 관측 및 완화 권고 (2026-11-13)",
    url: "https://www.ic3.gov/csa/2026/261113.pdf",
  },
  {
    title: "Google Threat Intelligence Group · 에이전트 프레임워크 악용 조사",
    url: "https://cloud.google.com/blog/topics/threat-intelligence/artex-and-friends-enter-agentic-offensive-frameworks",
  },
] as const;
