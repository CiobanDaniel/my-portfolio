export type ProjectCategory = "Systems & Security" | "Embedded" | "Mobile & Web";

export interface FeaturedProject {
  repoName: string;
  title: string;
  category: ProjectCategory;
  summary: string;
  highlights: string[];
  stack: string[];
  language: string;
  fallbackUrl: string;
}

export const FEATURED_PROJECTS: FeaturedProject[] = [
  {
    repoName: "encrypted-chat",
    title: "E2EE Messaging System",
    category: "Systems & Security",
    summary:
      "Asynchronous client-server chat application implementing true End-to-End Encryption over TCP/IP sockets with a non-blocking desktop UI.",
    highlights: [
      "Elliptic-curve key negotiation using SECP384R1 (ECDH) and key derivation via HKDF-SHA256.",
      "Authenticated message encryption with AES-GCM and dynamic per-message nonce generation.",
      "Multithreaded socket architecture paired with a responsive CustomTkinter interface.",
    ],
    stack: ["Python", "TCP/IP Sockets", "ECDH / HKDF", "AES-GCM", "CustomTkinter"],
    language: "Python",
    fallbackUrl: "https://github.com/CiobanDaniel/encrypted-chat",
  },
  {
    repoName: "Embedded-project---Internship-2025",
    title: "EFM32 Zero Gecko Embedded Suite",
    category: "Embedded",
    summary:
      "End-to-end bare-metal firmware built for the ARM Cortex-M0+ microcontroller featuring multi-sensor acquisition and a custom GUI menu.",
    highlights: [
      "Low-level peripheral drivers including hardware Timers, PWM LED control, and software debouncing for physical and capacitive buttons.",
      "Multi-sensor integration (Proximity, IR, Temperature/Humidity/UV) with hysteresis control algorithms.",
      "Modular C architecture structured around Clean Code principles and interactive program selection.",
    ],
    stack: ["C", "ARM Cortex-M0+", "PWM & Timers", "Sensor Drivers", "Bare-Metal"],
    language: "C",
    fallbackUrl: "https://github.com/CiobanDaniel/Embedded-project---Internship-2025",
  },
  {
    repoName: "SI-Microsistem-plati-cu-Agenti",
    title: "Multi-Agent Payment Microsystem",
    category: "Systems & Security",
    summary:
      "Distributed banking simulation modeling autonomous interactions between a central bank node and multiple ATM agents.",
    highlights: [
      "Built on the JADE (Java Agent Development Framework) Multi-Agent platform.",
      "Models message-passing protocols, concurrent transactions, and autonomous agent coordination.",
      "Designed with modular agent behaviors for distributed systems coursework.",
    ],
    stack: ["Java", "JADE Framework", "Multi-Agent Systems", "Distributed Systems"],
    language: "Java",
    fallbackUrl: "https://github.com/CiobanDaniel/SI-Microsistem-plati-cu-Agenti",
  },
  {
    repoName: "route-planner-android",
    title: "Route Planner Android App",
    category: "Mobile & Web",
    summary:
      "Android application for multi-stop delivery and task route planning across multiple locations.",
    highlights: [
      "Clean mobile interface tailored for organizing multi-destination schedules.",
      "Built in Kotlin using the Android SDK with structured state and location workflows.",
    ],
    stack: ["Kotlin", "Android SDK", "Mobile UI"],
    language: "Kotlin",
    fallbackUrl: "https://github.com/CiobanDaniel/route-planner-android",
  },
];
