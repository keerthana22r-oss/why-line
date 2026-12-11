/* Topics that are not languages: the tools people meet right after their first
   program. Short, honest, and no invented output — commands are shown for
   reading, not executed by this prototype. */
window.WHYLINE_TOPICS = {
  docker: {
    title: "Docker",
    aliases: "container containers image images dockerfile compose shipping deploy environment",
    tagline: "Package an app with everything it needs, so it runs the same everywhere.",
    what: [
      "Docker builds an image: a read-only package containing your code, its runtime and its dependencies. A container is a running instance of that image — an isolated process, not a virtual machine, so it starts in a moment.",
      "A Dockerfile is the recipe. Each line adds a layer, and layers are cached, which is why a good Dockerfile copies your dependency list before your source code."
    ],
    why: "Most “works on my machine” failures are a missing version or a missing file. Docker makes that part of the project explicit: the environment is written down in a file you can read, review and change.",
    terms: [
      ["image", "The packaged filesystem your app runs from."],
      ["container", "One running instance of an image."],
      ["Dockerfile", "The recipe that builds an image."],
      ["registry", "Where images are stored and pulled from."]
    ],
    steps: [
      { cmd: "docker run --rm hello-world", note: "Pull and run a test image. --rm deletes the container when it exits." },
      { cmd: "docker build -t myapp .", note: "Build the image from the Dockerfile in this folder and tag it myapp." },
      { cmd: "docker run --rm -p 3000:3000 myapp", note: "Map port 3000 on your machine to port 3000 in the container." },
      { cmd: "docker ps", note: "See what is running right now." }
    ],
    related: [
      { label: "Bash — the shell you will type this into", href: "course.html?lang=bash" },
      { label: "Kubernetes — when one container is not enough", href: "topic.html?topic=kubernetes" }
    ]
  },
  kubernetes: {
    title: "Kubernetes",
    aliases: "k8s kubectl cluster pod pods deployment deployments orchestration scaling helm",
    tagline: "Run many containers across many machines, and keep them running.",
    what: [
      "Kubernetes is a scheduler and a set of controllers. You describe the state you want — three copies of an image, reachable on a port — and Kubernetes keeps the cluster in that state, restarting and replacing containers as machines fail.",
      "The objects you will meet first are the Pod (one container, sometimes a few), the Deployment (which keeps N pods alive) and the Service (a stable address in front of them)."
    ],
    why: "Running one container by hand is easy. Keeping dozens alive through restarts, deploys and machine failures is the problem Kubernetes solves — and for a single small app it is a lot of machinery, which is why people often start with Docker alone.",
    terms: [
      ["pod", "The smallest unit: one or more containers."],
      ["deployment", "A controller that keeps a set number of pods running."],
      ["service", "A stable network address for a set of pods."],
      ["kubectl", "The command-line client for a cluster."]
    ],
    steps: [
      { cmd: "kubectl get pods", note: "List pods in the current namespace and their state." },
      { cmd: "kubectl apply -f app.yaml", note: "Send the desired state in a file to the cluster." },
      { cmd: "kubectl logs deploy/myapp", note: "Read logs from one pod behind a deployment." },
      { cmd: "kubectl scale deploy/myapp --replicas=3", note: "Ask for three pods instead of one." }
    ],
    related: [
      { label: "Docker — the containers Kubernetes runs", href: "topic.html?topic=docker" },
      { label: "Go — the language Kubernetes is written in", href: "course.html?lang=go" }
    ]
  },
  git: {
    title: "Git",
    aliases: "version control commit commits branch branches merge rebase github clone",
    tagline: "Snapshots of your project, so you can see what changed and go back.",
    what: [
      "Git records your project as a series of commits. Each commit is a snapshot plus a message, and each one points back at the commit before it, so the history is a chain you can read.",
      "Branches are movable labels on that chain. Making a branch costs nothing, which is why the habit is: branch, commit small steps, merge when it works."
    ],
    why: "Without version control, “undo” ends at your last save, and every experiment risks the only copy of your work. With it, a mistake is a commit you can inspect and revert, and working with other people stops meaning renamed files in a shared folder.",
    terms: [
      ["commit", "A saved snapshot with a message."],
      ["branch", "A movable label for a line of work."],
      ["remote", "Another copy of the repository, usually on a server."],
      ["working tree", "The files as they are right now."]
    ],
    steps: [
      { cmd: "git status", note: "What changed, what is staged, what is untracked." },
      { cmd: "git add -A", note: "Stage every change for the next commit." },
      { cmd: "git commit -m \"Add loop primer\"", note: "Save the staged changes with a message about why." },
      { cmd: "git log --oneline", note: "Read the history one line per commit." },
      { cmd: "git switch -c try-a-new-idea", note: "Start a branch so the experiment cannot break your working code." }
    ],
    related: [
      { label: "Bash — where these commands live", href: "course.html?lang=bash" },
      { label: "Testing — check the work before you commit it", href: "topic.html?topic=testing" }
    ]
  },
  http: {
    title: "HTTP and APIs",
    aliases: "api apis rest http request response endpoint json status code server client fetch",
    tagline: "How one program asks another for data, and what comes back.",
    what: [
      "HTTP is a request-and-response protocol. The client sends a method (GET to read, POST to create), a path and some headers; the server answers with a status code, headers and a body.",
      "An API is an agreement about those paths and bodies. When the body is JSON, both sides can read it without sharing a programming language — which is why a Python service and a browser app can talk at all."
    ],
    why: "Almost every app you will build is at least two programs talking. Knowing the status code family turns “it doesn't work” into “the server rejected my body” (400) or “that path does not exist” (404) or “the server itself broke” (500).",
    terms: [
      ["endpoint", "A path plus a method, such as GET /users."],
      ["status code", "The result class: 2xx worked, 4xx your request, 5xx the server."],
      ["JSON", "Text that carries objects and lists between programs."],
      ["header", "Metadata sent with the request or response."]
    ],
    steps: [
      { cmd: "curl https://example.com", note: "A GET request; the body is printed to your terminal." },
      { cmd: "curl -i https://example.com", note: "Include the response headers and status line." },
      { cmd: "curl -X POST -H \"Content-Type: application/json\" -d '{\"name\":\"Ada\"}' https://example.com/users", note: "Send JSON to create something." }
    ],
    related: [
      { label: "JavaScript — what browsers use to call APIs", href: "course.html?lang=javascript" },
      { label: "SQL — where the data usually lives", href: "course.html?lang=sql" }
    ]
  },
  testing: {
    title: "Testing",
    aliases: "test tests unit integration pytest assertion regression tdd coverage quality",
    tagline: "Make the computer check your work, so you stop checking it by hand.",
    what: [
      "A test is code that calls your code and asserts what should happen. A unit test checks one small piece in isolation; an integration test checks that pieces still fit together.",
      "Most tests follow the same three beats: arrange the inputs, act by calling the thing, assert the result. A failing test then tells you which beat broke."
    ],
    why: "Every time you check output by hand you learn something and forget it. A test keeps that knowledge and runs it in a second, which is what makes changing code safe instead of frightening.",
    terms: [
      ["unit test", "One piece of behaviour, checked in isolation."],
      ["assertion", "A statement that must be true."],
      ["regression", "A bug that used to work and now does not."],
      ["fixture", "Shared setup a test needs before it runs."]
    ],
    steps: [
      { cmd: "python -m pytest", note: "Run the Python test suite in the current folder." },
      { cmd: "npm test", note: "Run whatever the package.json test script defines." },
      { cmd: "go test ./...", note: "Run every Go package's tests." }
    ],
    related: [
      { label: "Python — the language in the practice questions here", href: "course.html?lang=python" },
      { label: "Git — commit when the tests are green", href: "topic.html?topic=git" }
    ]
  }
};
