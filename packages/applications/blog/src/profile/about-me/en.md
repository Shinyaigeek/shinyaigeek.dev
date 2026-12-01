---
name: "Shinyaigeek(Shinobu Hayashi)"
location: "Japan"
occupation: "Software Engineer"
---

Hi! I am Shinyaigeek(Shinobu Hayashi). I am a Software Engineer in Japan.

These days I build the factory more than the software. AI agents measure, implement, verify and fix; humans stand on the loop, watching it and stepping in only when they need to, instead of turning every crank by hand. My work is designing and building what makes that safe: the measurement, the verification harnesses, the guardrails and the platform underneath.

The axis I build it around is application reliability and quality. The faster and the more agents can push changes, the more a factory is judged by whether it notices when something breaks and whether it can fix things without breaking others. I build SLIs/SLOs, RUM, error triage and regression testing into the loop not as something for people to watch, but as the way the loop checks and protects quality itself. The goal is still the one I have always had, maximizing the delivery of user value. The factory is how I get there now.

Currently I am on the frontend team of LIPS, a cosmetics app, building the platform that lets AI agents run its improvement work. I set up RUM, Session Replay and a set of verification harnesses so that agents can safely run the loop from measurement through fix to verification, and on top of it we keep shipping performance work, large framework and library upgrades and bug triage. Since I joined, the team's commit count has roughly doubled, pages rated poor on LCP / FCP are down to a third, and the bug rate is down to between a half and a third.

Alongside it, I work at a healthtech company as an embedded platform engineer across several product teams, mostly replacing human procedures with loops: an LLM agent that routes production errors to the right engineer from their Sentry tags, and Claude Code automating environment setup, which cut onboarding from three days to about thirty minutes. I have also been a core implementer on the re-architecture of a ~10M MAU service from Rails to Node.js, which cut median latency to ~40% of the original, and on the rebuild of an LLM batch platform.

The factory stands on the foundational layers I have always been good at: build systems, edge computing and static analysis. Consolidating nearly 20 repositories into a single monorepo, building an edge build-and-delivery platform that shrank script bundles by nearly 90%, and migrating about 1,000 components with a codemod are the same work as laying ground solid enough for agents to push large changes across safely.

I try not to keep technical decisions to myself, encoding them as conventions, guardrails, static analysis rules and skills for agents so that they stay with the team after I move on. The less a person has to remember, the more correctly the factory runs without one.

Additionally, I contribute to OSS. I am a core contributor of pnpm, where I mainly worked on its task runner. I commit continuously to OpenUI, a Generative UI framework, and keep sending upstream fixes to vitest, biome and oxc-project. On my own I build tools for observing and verifying the loops agents run, such as cc-skills-usage, which analyzes Claude Code skill usage, and qain, a semantic style regression testing tool for browsers.

Messages about software development job is welcome!
