// Projects data - edit this file to add your own projects
const PROJECTS = [
  {
    name: "NEXUS-IDS",
    repo: "NEXUS-IDS",
    stack: ["TypeScript", "React", "Vite", "Flask", "Python", "Tailwind CSS", "Suricata"],
    desc: "Real-time network intrusion detection dashboard for Suricata EVE JSON alerts. Flask backend tails and classifies alerts with REST API; React + Vite frontend visualizes security activity with severity mapping, attack classification, timeline summaries, search/filtering, and auth-protected routes.",
    githubUser: "boryevilx7"
  },
  {
    name: "Mini-SIEM",
    repo: "Mini-SIEM",
    stack: ["Python", "FastAPI", "Scapy", "Grafana"],
    desc: "A lightweight SIEM that collects Linux auth and Windows security logs, detects SSH/RDP brute force and network anomalies, and visualizes threats in real time."
  },
  {
    name: "pwntools-helper",
    repo: "pwntools-helper",
    stack: ["Python", "pwntools", "CLI"],
    desc: "CLI tool that automates common pwn workflows: binary analysis, ROP chain generation, and exploit scaffolding."
  },
  {
    name: "crypto-toolkit",
    repo: "crypto-toolkit",
    stack: ["Python", "SageMath", "CLI"],
    desc: "Collection of crypto CTF utilities: RSA attacks, lattice reduction helpers, hash length extension, and block cipher oracles."
  },
  {
    name: "web-fuzzer",
    repo: "web-fuzzer",
    stack: ["Go", "FastHTTP", "CLI"],
    desc: "Fast recursive web fuzzer with intelligent parameter discovery, WAF evasion, and result deduplication."
  }
];