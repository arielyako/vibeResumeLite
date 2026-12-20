const SAMPLE_JOB_DESCRIPTION = [
'Senior Gameplay & Systems Engineer — Interactive Entertainment Studio',
'',
'We are looking for a creative and technically rigorous Gameplay & Systems Engineer to architect responsive game loops, real-time combat mechanics, and high-throughput client tooling.',
'',
'Key Responsibilities:',
'- Design and implement modular gameplay systems, state machines, and deterministic event pipelines in C++ and TypeScript.',
'- Optimize frame times, asset streaming, and memory budgets for smooth 60+ FPS performance across target hardware.',
'- Collaborate closely with narrative designers, artists, and QA engineers to rapidly prototype interactive features and debug complex edge cases.',
'- Build automated regression harnesses and telemetry dashboards to validate combat balance and system stability.',
'',
'Qualifications:',
'- Strong proficiency in C++, C#, or TypeScript with deep understanding of data-oriented design and real-time simulation.',
'- Proven experience shipping interactive titles, game engines, or low-latency frontend/simulation systems.',
'- Track record of profiling and resolving CPU/GPU bottlenecks and mentoring junior developers.'
].join('\n');

const SAMPLE_RESUME_MARKDOWN = [
'# **Saiba Momoi**',
'<p class="contact">',
'D.U. Shiratori District, Kivotos',
'|',
'+81-90-2410-8832',
'|',
'<a href="mailto:momoi.saiba@millennium.edu.kv">momoi.saiba@millennium.edu.kv</a>',
'|',
'<a href="https://www.linkedin.com/in/saiba-momoi-gamedev/">linkedin.com/in/saiba-momoi-gamedev</a>',
'</p>',
'',
'Gameplay Systems Engineer and Scenario Designer with hands-on experience building responsive real-time combat loops, modular state machines, and rapid prototyping pipelines. Proven ability to optimize frame pacing, collaborate across multidisciplinary creative teams, and deliver polished interactive experiences under tight release milestones.',
'',
'## Experience',
'### **Lead Gameplay & Systems Programmer** | **Game Development Department, Kivotos** | *Apr 2023 - Present*',
'- Architected a modular finite-state combat and boss AI framework in C++ and TypeScript, reducing new encounter prototyping time by 45% across 12 playable stages.',
'- Profiled and refactored hot-path entity update loops and object pooling, cutting frame-time spikes by 38% and stabilizing 60 FPS performance.',
'- Built an automated combat telemetry and replay verifier that caught 90+ deterministic state desync bugs prior to showcase builds.',
'',
'### **Gameplay Engineering Intern** | **Veritas Systems Lab, Kivotos** | *Jun 2022 - Mar 2023*',
'- Implemented input buffering, hit-stop feedback, and configurable projectile patterns for a fast-paced action prototype.',
'- Created a live JSON parameter hot-reload tool enabling designers to tune character movement curves without recompiling.',
'- Collaborated with UI and audio engineers to synchronize frame-accurate visual cues and spatial sound triggers.',
'',
'## Projects',
'### [**Tales of Millennium: Chronicle Engine**](https://github.com/saiba-momoi/chronicle-engine) | *Sep 2023 - Feb 2024*',
'- Engineered a lightweight 2D/2.5D action-RPG engine featuring custom AABB/circle collision detection, branching dialogue scripting, and save-state serialization.',
'- Integrated deterministic seed playback so QA testers could reproduce and share boss-fight bug reports via compact replay seeds.',
'',
'### **Retro Frame-Pacer & Input Latency Profiler** | *Jan 2023 - May 2023*',
'- Built a cross-platform frame-timing overlay and input-to-photon latency diagnostic utility used across 4 student game showcase teams.',
'',
'## Education',
'- **B.Eng. in Game Engineering & Interactive Media** | Millennium Science School, Kivotos | *Apr 2021 - Mar 2025*\\',
'  GPA: 3.85/4.00'
].join('\n');

// =========================================================================
// 3. LOCAL VAULT & STATE
// =========================================================================
window.SAMPLE_JOB_DESCRIPTION = SAMPLE_JOB_DESCRIPTION;
window.SAMPLE_RESUME_MARKDOWN = SAMPLE_RESUME_MARKDOWN;
