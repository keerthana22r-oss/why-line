/* One short, honest introduction per catalogued language.
   Only the four authored languages carry a code sample; the rest say so
   rather than showing code that does not exist yet. */
window.WHYLINE_LANGUAGE_INTROS = {
  python: {
    tagline: "Readable code for data, automation and the web.",
    what: "Python is a general-purpose language designed for readable code. Indentation defines the blocks, so a program reads close to plain English, and the same language covers scripts, web backends, data work and machine learning.",
    uses: ["Data analysis", "Automation and scripts", "Web backends", "Machine learning"],
    sample: [
      "name = \"Ada\"",
      "for i in range(1, 4):",
      "    print(i, \"hello from\", name)"
    ],
    sampleNote: "No semicolons and no type declarations: indentation defines the block."
  },
  javascript: {
    tagline: "The language every browser runs.",
    what: "JavaScript is the programming language built into web browsers. It makes pages respond to clicks and input, and with Node.js the same language also runs servers, tools and command-line apps.",
    uses: ["Interactive web pages", "Node.js services", "Browser apps", "Automation"],
    sample: [
      "const name = \"Ada\";",
      "for (let i = 1; i < 4; i++) {",
      "  console.log(i, \"hello from\", name);",
      "}"
    ],
    sampleNote: "Braces group the loop; the browser runs this as written."
  },
  java: {
    tagline: "Structured code for large systems and Android.",
    what: "Java is a class-based language that runs on the JVM. You write explicit types, and the same compiled program can run on many operating systems, which made it a default for large backends and Android apps.",
    uses: ["Enterprise backends", "Android apps", "Large systems", "Teaching OOP"],
    sample: [
      "String name = \"Ada\";",
      "for (int i = 1; i < 4; i++) {",
      "    System.out.println(i + \" hello from \" + name);",
      "}"
    ],
    sampleNote: "Types are written out, and every statement ends with a semicolon. Reading mode today."
  },
  cpp: {
    tagline: "Control and speed close to the machine.",
    what: "C++ extends C with classes, templates and a large standard library. It gives you fine control over memory and performance, which is why games, browsers and trading systems rely on it.",
    uses: ["Games and engines", "Systems software", "Embedded and real-time", "Performance-critical tools"],
    sample: [
      "#include <iostream>",
      "#include <string>",
      "int main() {",
      "    std::string name = \"Ada\";",
      "    for (int i = 1; i < 4; ++i)",
      "        std::cout << i << \" hello from \" << name << \"\\n\";",
      "}"
    ],
    sampleNote: "You manage the program's entry point and include what you use. Reading mode today."
  },
  c: {
    tagline: "The small language underneath modern computing.",
    what: "C is a compact procedural language that maps closely to how a computer works. Operating systems, embedded firmware and language runtimes are still written in it, and its syntax shaped C++, Java, C# and JavaScript.",
    uses: ["Operating systems", "Embedded devices", "Compilers and runtimes", "Systems programming"]
  },
  csharp: {
    tagline: "A modern language for the .NET platform.",
    what: "C# is a statically typed, object-oriented language from Microsoft. It runs on .NET and is used for Windows and web backends, desktop apps, cloud services and Unity games.",
    uses: [".NET backends", "Windows desktop", "Unity games", "Cloud services"]
  },
  typescript: {
    tagline: "JavaScript with types, for code that scales.",
    what: "TypeScript adds a type system on top of JavaScript. Types are checked while you build, then erased for the browser, so large front-end and Node codebases get safer refactors and better editor help.",
    uses: ["Large web apps", "Node services", "Design systems", "Teams sharing code"]
  },
  sql: {
    tagline: "Ask questions of data, not of a machine.",
    what: "SQL is a declarative query language for relational databases. You describe the rows you want, and the database plans how to fetch them; it is not a general-purpose programming language.",
    uses: ["Querying databases", "Reporting and analytics", "Data pipelines", "Application backends"]
  },
  go: {
    tagline: "Simple, compiled and built for concurrency.",
    what: "Go is a statically typed language from Google with a small syntax and fast builds. Goroutines and channels make concurrent network services approachable, and a single binary is easy to deploy.",
    uses: ["Cloud services", "CLIs and tooling", "Network servers", "DevOps infrastructure"]
  },
  rust: {
    tagline: "Memory safety without a garbage collector.",
    what: "Rust is a systems language with compile-time ownership rules. The compiler rejects many memory and concurrency bugs before the program runs, while still producing native-speed binaries.",
    uses: ["Systems programming", "CLIs and tools", "WebAssembly", "Embedded and services"]
  },
  kotlin: {
    tagline: "Concise, safe code for Android and the JVM.",
    what: "Kotlin is a statically typed language that runs on the JVM and compiles to JavaScript or native code. Google supports it for Android, and it is designed to remove common null-pointer and boilerplate problems.",
    uses: ["Android apps", "JVM backends", "Multiplatform apps", "Gradle tooling"]
  },
  swift: {
    tagline: "Apple's language for apps and beyond.",
    what: "Swift is a compiled, type-safe language from Apple. It is the main language for iOS, macOS, watchOS and tvOS apps, with modern syntax and memory safety by default.",
    uses: ["iOS and macOS apps", "Apple services", "SwiftUI interfaces", "Server-side Swift"]
  },
  php: {
    tagline: "The server-side language of the web.",
    what: "PHP runs on the server and generates web pages. It is embedded in HTML, widely deployed on shared hosting, and powers large platforms through frameworks such as Laravel and WordPress.",
    uses: ["Web backends", "Content sites", "APIs", "Legacy web systems"]
  },
  ruby: {
    tagline: "Code that reads like the intent.",
    what: "Ruby is a dynamic, object-oriented language designed for programmer happiness. Its clean syntax and the Rails framework made it a popular choice for web products and automation.",
    uses: ["Web apps with Rails", "Scripting", "Prototyping", "DevOps tooling"]
  },
  r: {
    tagline: "Statistics and visuals, first-class.",
    what: "R is a language and environment built for statistics and data visualization. Vectors and data frames are core types, and packages such as ggplot2 and dplyr cover analysis end to end.",
    uses: ["Statistical analysis", "Data visualization", "Research", "Bioinformatics"]
  },
  julia: {
    tagline: "Scientific computing with speed.",
    what: "Julia is a dynamic language built for numerical and scientific work. It combines a Python-like surface with a compiler that specializes code for performance, and multiple dispatch is central to its design.",
    uses: ["Numerical computing", "Scientific research", "Data science", "Simulation"]
  },
  matlab: {
    tagline: "Matrices and models for engineers.",
    what: "MATLAB is a numerical computing environment built around matrices. It is common in engineering, control systems and signal processing, with toolboxes for simulation and analysis.",
    uses: ["Engineering analysis", "Signal processing", "Control systems", "Academic teaching"]
  },
  dart: {
    tagline: "The language behind Flutter apps.",
    what: "Dart is a client-optimized language from Google. It powers Flutter, where one codebase builds mobile, web and desktop interfaces, and it supports both just-in-time and ahead-of-time compilation.",
    uses: ["Flutter apps", "Cross-platform UI", "Web apps", "Client tooling"]
  },
  scala: {
    tagline: "Functional and object-oriented on the JVM.",
    what: "Scala combines object-oriented and functional programming on the JVM. Its type system and immutable-first style suit large data pipelines, and Apache Spark is written in it.",
    uses: ["Data engineering", "Distributed systems", "JVM backends", "Functional programming"]
  },
  haskell: {
    tagline: "A pure functional language with strong types.",
    what: "Haskell is a statically typed, purely functional language. Functions are values, evaluation is lazy by default, and the type system is used to make illegal states hard to represent.",
    uses: ["Compilers and research", "Financial systems", "Functional programming", "Teaching type systems"]
  },
  elixir: {
    tagline: "Fault-tolerant concurrency on the Erlang VM.",
    what: "Elixir runs on the Erlang virtual machine and inherits its lightweight processes and supervision trees. It is designed for systems that must stay up, and Phoenix makes it practical for real-time web apps.",
    uses: ["Real-time web apps", "Distributed systems", "Telecom-style reliability", "IoT backends"]
  },
  clojure: {
    tagline: "A Lisp for the JVM, built around data.",
    what: "Clojure is a functional Lisp dialect that runs on the JVM. Immutable data structures and a small core make it strong for concurrent data processing, and its syntax is code-as-data.",
    uses: ["Data processing", "JVM services", "Functional programming", "Rapid prototyping"]
  },
  fsharp: {
    tagline: "Functional-first programming on .NET.",
    what: "F# is a functional-first language on .NET. It supports immutable data, pattern matching and type inference, while still interoperating with C# and the wider .NET ecosystem.",
    uses: [".NET services", "Data science", "Domain modelling", "Financial systems"]
  },
  lua: {
    tagline: "A small language built to be embedded.",
    what: "Lua is a lightweight scripting language designed to be embedded in other programs. Games, tools and appliances use it for configuration and gameplay logic because the runtime is tiny and easy to integrate.",
    uses: ["Game scripting", "Embedded scripting", "Configuration", "Prototyping"]
  },
  perl: {
    tagline: "Text processing with decades of reach.",
    what: "Perl is a dynamic language that became famous for text processing and system administration. Its regular expressions and flexibility still power a large amount of legacy infrastructure and reporting.",
    uses: ["Text processing", "System administration", "Legacy maintenance", "Log analysis"]
  },
  objectivec: {
    tagline: "The C-based language behind early Apple apps.",
    what: "Objective-C adds Smalltalk-style objects and messaging to C. It was Apple's main app language before Swift, and a great deal of existing macOS and iOS code still depends on it.",
    uses: ["Legacy Apple apps", "macOS and iOS maintenance", "Cocoa frameworks", "Interop with Swift"]
  },
  ada: {
    tagline: "Engineering language for safety-critical software.",
    what: "Ada is a statically typed language designed for reliability and long-lived systems. It is used where failure is expensive, including avionics, rail and defence, and it makes contracts and range checks explicit.",
    uses: ["Aerospace and defence", "Rail and transport", "Safety-critical systems", "Real-time embedded"]
  },
  assembly: {
    tagline: "The CPU's own instructions, written by hand.",
    what: "Assembly is a human-readable form of a processor's machine instructions. It is specific to each architecture and gives direct control over registers and memory, at the cost of portability and verbosity.",
    uses: ["Bootloaders and firmware", "Performance kernels", "Reverse engineering", "Embedded devices"]
  },
  solidity: {
    tagline: "Programs that run on a blockchain.",
    what: "Solidity is a statically typed language for smart contracts on Ethereum-compatible chains. Contract code is deployed on-chain, so storage costs and security mistakes are permanent and visible.",
    uses: ["Smart contracts", "DeFi protocols", "NFT contracts", "On-chain tooling"]
  },
  zig: {
    tagline: "A small systems language with explicit control.",
    what: "Zig is a compiled systems language focused on explicit memory management and C interoperability. It aims to make low-level code predictable, with no hidden allocations or control flow.",
    uses: ["Systems programming", "Embedded software", "C libraries and tooling", "WebAssembly"]
  },
  nim: {
    tagline: "Python-like syntax, compiled performance.",
    what: "Nim is a statically typed compiled language with a Python-inspired syntax. It offers garbage collection, macros and C interoperability, and produces small native binaries.",
    uses: ["CLIs and tools", "Embedded scripting", "Game tooling", "Native services"]
  },
  groovy: {
    tagline: "A dynamic JVM language for scripts and builds.",
    what: "Groovy is a dynamic language for the JVM that blends with Java. It is used for Gradle build scripts, testing, and quick automation where Java's ceremony would slow you down.",
    uses: ["Gradle builds", "JVM scripting", "Testing", "Automation"]
  },
  vbnet: {
    tagline: "Visual Basic on the .NET platform.",
    what: "Visual Basic is a .NET language with readable, English-like syntax. It is common in Windows business applications and office automation, and interoperates with C# libraries.",
    uses: ["Windows business apps", "Office automation", ".NET maintenance", "Internal tools"]
  },
  fortran: {
    tagline: "The enduring language of numerical science.",
    what: "Fortran is one of the oldest high-level languages and remains strong in numerical computing. Modern Fortran has arrays, modules and parallel features, and large scientific codes still depend on it.",
    uses: ["Scientific computing", "Numerical simulation", "Weather and climate", "High-performance computing"]
  },
  cobol: {
    tagline: "The language that still runs business data.",
    what: "COBOL is a verbose, business-oriented language designed for record processing. Banks, insurers and governments still run critical batch systems written in it, and maintenance skills remain in demand.",
    uses: ["Banking batch systems", "Insurance records", "Government systems", "Mainframe maintenance"]
  },
  prolog: {
    tagline: "Describe the rules; let the engine search.",
    what: "Prolog is a logic programming language built on facts, rules and queries. You state what is true and the runtime searches for solutions, which suits parsing, rules engines and constraint problems.",
    uses: ["Rules engines", "Parsing", "Constraint solving", "AI research"]
  },
  scheme: {
    tagline: "A minimal Lisp with a focus on clarity.",
    what: "Scheme is a small Lisp dialect known for its minimal syntax and lexical scope. It is used in teaching, language research and embedded scripting, and recursive functions are central.",
    uses: ["Teaching computer science", "Language research", "Embedded scripting", "Symbolic computation"]
  },
  ocaml: {
    tagline: "Fast functional code with a practical type system.",
    what: "OCaml is a functional language with strong static types and efficient native compilation. Pattern matching and modules make it popular for compilers, formal tools and finance.",
    uses: ["Compilers and tools", "Financial systems", "Formal verification", "Systems programming"]
  },
  erlang: {
    tagline: "Concurrency and uptime as design goals.",
    what: "Erlang was built for telecom systems that cannot go down. Lightweight processes, message passing and supervision let failures be isolated and restarted, and its runtime underpins Elixir.",
    uses: ["Telecom infrastructure", "Fault-tolerant services", "Messaging systems", "Distributed systems"]
  },
  crystal: {
    tagline: "Ruby-like syntax, compiled speed.",
    what: "Crystal is a statically typed compiled language with Ruby-inspired syntax. Type inference keeps code concise while producing native binaries, and it interoperates with C.",
    uses: ["Web services", "CLIs and tools", "Native apps", "Ruby-style teams"]
  },
  bash: {
    tagline: "The glue language of Unix systems.",
    what: "Bash is the default shell on most Linux and macOS systems. It chains programs with pipes and redirection, which makes it the practical language for servers, builds and repetitive file work.",
    uses: ["Server automation", "Build scripts", "File processing", "CI pipelines"]
  },
  powershell: {
    tagline: "Windows automation with objects, not text.",
    what: "PowerShell is a shell and scripting language for Windows and cross-platform administration. It passes objects between commands, which makes system and cloud automation more structured than plain text pipelines.",
    uses: ["Windows administration", "Azure automation", "Active Directory", "CI and provisioning"]
  }
};
