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
    tryIt: "Write a Dockerfile for a small app in four lines: a base image, a copy of the dependency list, the install command, then a copy of your code. Read it back and point at the line that sets the runtime. That line is the answer to “works on my machine”.",
    related: [
      { label: "Bash — the shell you will type this into", href: "course.html?lang=bash" },
      { label: "Kubernetes — when one container is not enough", href: "topic.html?topic=kubernetes" }
    ],
    check: {
      q: "The app works on your laptop, but a teammate gets a missing-library error. Which change stops this failure from coming back?",
      options: [
        { label: "Put the runtime and dependencies in the image", correct: true,
          why: "The image carries the filesystem the app runs in, so a build on another machine uses the same runtime and libraries.",
          blocks: [
            { title: "The model", text: "A Dockerfile writes the environment down. Anyone who builds it gets the same files, not a set of spoken instructions." },
            { title: "Why it matters", text: "A failure that only appears on one machine is usually an unwritten dependency. The image makes it visible and reviewable." }
          ] },
        { label: "Send the teammate your dependency list",
          why: "A package list fixes library versions, but not the system libraries, shell or runtime around them. The same list on another OS can still fail.",
          blocks: [
            { title: "The model", text: "Your language's packages are one layer of the environment. The operating system and its libraries are another." },
            { title: "A simpler case", text: "A Python package can install cleanly and still fail because a system library it links to is missing." }
          ] },
        { label: "Ask them to use the same operating system version",
          why: "The same OS is a start, but the machine is still set up by hand. One missed package brings the same error back.",
          blocks: [
            { title: "The model", text: "An environment you rebuild by hand drifts. A file you build from does not." }
          ] },
        { label: "Add the missing package to the README",
          why: "A README is prose. Nothing checks it, so the next new machine can still be missing the package and no build will warn you.",
          blocks: [
            { title: "The model", text: "Documentation helps a person. The image is what the program actually runs inside." }
          ] }
      ],
      unsure: {
        label: "Not sure yet",
        blocks: [
          { title: "Start here", text: "Write down everything the app needs besides its own code: the runtime, the libraries, the system tools." },
          { title: "Then check", text: "Ask which of those is written in a file that a build can read and repeat." }
        ]
      },
      takeaway: "If the environment is not written down in a file, it is not reproducible."
    }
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
    tryIt: "On paper, describe a web app as three objects: a Deployment that asks for two pods, a Service in front of them, and the port the Service exposes. Then cross out one pod and write which controller puts it back, and why that needs no second command from you.",
    related: [
      { label: "Docker — the containers Kubernetes runs", href: "topic.html?topic=docker" },
      { label: "Go — the language Kubernetes is written in", href: "course.html?lang=go" }
    ],
    check: {
      q: "A Deployment asks for three pods. The machine holding two of them fails. What keeps the app at three pods?",
      options: [
        { label: "A controller starts two replacement pods on other machines", correct: true,
          why: "You declared three pods. The controller compares that with what exists and creates the missing two wherever the scheduler can place them.",
          blocks: [
            { title: "The model", text: "Kubernetes stores the state you want. Controllers keep making the real cluster match it, without a new command from you." },
            { title: "Why it matters", text: "This is the difference from running containers by hand: a failure is repaired, not reported and left." }
          ] },
        { label: "The failed machine restarts its two pods",
          why: "The machine is gone. Its pods cannot restart there, so replacement pods have to run on machines that still answer.",
          blocks: [
            { title: "The model", text: "A pod is tied to the machine it runs on. When that machine fails, the pod is lost with it." },
            { title: "A simpler case", text: "Unplug one server. Nothing on it can restart itself; another server has to take the work." }
          ] },
        { label: "Someone has to run kubectl apply again",
          why: "apply sends the desired state once. After that, controllers keep watching the cluster and act on changes without another apply.",
          blocks: [
            { title: "The model", text: "A Deployment is a standing request, not a one-time command." }
          ] },
        { label: "The Deployment drops to one pod and stays there",
          why: "A Deployment exists to hold a number of pods. One surviving pod is the problem it is built to correct, not the end state.",
          blocks: [
            { title: "The model", text: "The number in the Deployment is the target. The controller does not accept a smaller count as final." }
          ] }
      ],
      unsure: {
        label: "Not sure yet",
        blocks: [
          { title: "Start here", text: "Separate the two things: the number you asked for, and the pods that exist right now." },
          { title: "Then check", text: "Ask which part of Kubernetes compares those two numbers and acts when they differ." }
        ]
      },
      takeaway: "You declare the number you want; controllers keep making the cluster match it."
    }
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
    tryIt: "In a folder you can throw away: git init, add one file, commit, change one line, commit again. Run git log --oneline and git show HEAD~1. Point at the line that shows the second commit kept the first as its parent.",
    related: [
      { label: "Bash — where these commands live", href: "course.html?lang=bash" },
      { label: "Testing — check the work before you commit it", href: "topic.html?topic=testing" }
    ],
    check: {
      q: "You make two commits in a row. What does the second commit hold?",
      options: [
        { label: "A snapshot of the project and a pointer to the first commit", correct: true,
          why: "Each commit freezes the tracked files and names the commit before it, so the history is a chain you can read and return to.",
          blocks: [
            { title: "The model", text: "A commit is a full snapshot plus a parent. The parent is what makes two snapshots a history instead of two loose copies." },
            { title: "Why it matters", text: "Because every commit keeps its parent, you can compare any two points and revert one step without losing the rest." }
          ] },
        { label: "Only the lines that changed in the second step",
          why: "The history view shows changes, but each commit stores the state of the tracked files. A diff is calculated by comparing two commits.",
          blocks: [
            { title: "The model", text: "Git stores the project, then shows you the difference. It does not store only the difference." },
            { title: "A simpler case", text: "Check out an old commit and you get a complete working tree, not a folder with a few changed lines." }
          ] },
        { label: "A copy of the whole folder, including .git",
          why: "A commit records the tracked files. It does not copy the repository's own database or ignored files such as build output.",
          blocks: [
            { title: "The model", text: "The .git folder holds the history. A commit is one entry inside it, so it cannot contain the folder that stores it." }
          ] },
        { label: "A link to the working tree as it looks now",
          why: "The working tree keeps changing after you commit. The commit stays as it was, which is what makes it a reliable point to return to.",
          blocks: [
            { title: "The model", text: "A snapshot is frozen at the moment you commit. Later edits are new changes, not part of that commit." }
          ] }
      ],
      unsure: {
        label: "Not sure yet",
        blocks: [
          { title: "Start here", text: "Think about what git log can show you after the files have changed again." },
          { title: "Then check", text: "If a commit were only a pointer to the folder, what would happen to the old version when you edit a file?" }
        ]
      },
      takeaway: "A commit is a frozen snapshot with a parent; branches are labels on those commits."
    }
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
    tryIt: "Open the network panel in your browser's developer tools on any page and pick one request. Write down the method, the path, the status code and one response header. Then say who would have to change something if the status were 404 instead of 200.",
    related: [
      { label: "JavaScript — what browsers use to call APIs", href: "course.html?lang=javascript" },
      { label: "SQL — where the data usually lives", href: "course.html?lang=sql" }
    ],
    check: {
      q: "A request arrives, but the JSON body is missing a required field. Which response fits?",
      options: [
        { label: "400 Bad Request", correct: true,
          why: "The path exists and the server is working. The request itself is incomplete, and 4xx says the client has to change something.",
          blocks: [
            { title: "The model", text: "The first digit says who must fix the problem: 4xx is the request, 5xx is the server." },
            { title: "Why it matters", text: "A 400 tells the caller to send a complete body. Sending the same request again unchanged will not help." }
          ] },
        { label: "404 Not Found",
          why: "404 means the path does not exist. Here the path was found; only the body was incomplete, so this sends the caller to the wrong fix.",
          blocks: [
            { title: "The model", text: "404 is about the address. A missing field is about the content sent to a correct address." },
            { title: "A simpler case", text: "Knock on the right door with an empty form and the answer is not “no such address”." }
          ] },
        { label: "500 Internal Server Error",
          why: "500 blames the server. The server received a body without a required field, so the caller has to fix the request first.",
          blocks: [
            { title: "The model", text: "5xx says the server failed while handling a valid request. An incomplete body is not a server failure." }
          ] },
        { label: "200 OK",
          why: "The request reached the server, but it could not be carried out. 200 would tell the caller the work succeeded when it did not.",
          blocks: [
            { title: "The model", text: "Reaching the server is not the same as the server accepting the request." }
          ] }
      ],
      unsure: {
        label: "Not sure yet",
        blocks: [
          { title: "Start here", text: "Read the first digit of each code: 2 means success, 4 means the request, 5 means the server." },
          { title: "Then check", text: "Ask who has to change something for the next attempt to work: the caller or the server." }
        ]
      },
      takeaway: "The first digit says who must fix it: 4xx you, 5xx the server."
    }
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
    tryIt: "Write one test for a small function you already have, and include the input you are least sure about. Run it. If it fails, read the message before you change anything: that message is the bug talking.",
    related: [
      { label: "Python — the language in the practice questions here", href: "course.html?lang=python" },
      { label: "Git — commit when the tests are green", href: "topic.html?topic=git" }
    ],
    check: {
      q: "You fix a bug and add a test that fails on the old code. What does that test protect?",
      options: [
        { label: "The fixed behaviour, so the same bug cannot return unnoticed", correct: true,
          why: "The test fails when the bug is present and passes when it is fixed. That is a regression test: it keeps one known failure from coming back.",
          blocks: [
            { title: "The model", text: "A test is a claim about one behaviour. It only protects the claim it makes, and only if it fails when that claim is broken." },
            { title: "Why it matters", text: "A test written after the fix is only useful if you saw it fail before the fix. Otherwise it may pass for the wrong reason." }
          ] },
        { label: "Every other bug in the same file",
          why: "A test checks the behaviour it names. Other bugs in the file can still pass this test unnoticed.",
          blocks: [
            { title: "The model", text: "Coverage is not proof. One passing test says one behaviour works, not that the file is correct." },
            { title: "A simpler case", text: "A test that adds two numbers says nothing about how the same file reads a file from disk." }
          ] },
        { label: "The program staying fast",
          why: "The test checks a result, not a duration. A correct but slow version can pass it, and a fast wrong version can fail it.",
          blocks: [
            { title: "The model", text: "Correctness and speed are separate claims. A unit test usually checks only the first." }
          ] },
        { label: "You never needing to run the app again",
          why: "Tests cover the cases you wrote down. A person still has to try the paths no test names, especially anything visual or interactive.",
          blocks: [
            { title: "The model", text: "A test suite is a list of claims. It cannot cover behaviour nobody thought to claim." }
          ] }
      ],
      unsure: {
        label: "Not sure yet",
        blocks: [
          { title: "Start here", text: "Name the exact behaviour the test calls, and the input it uses." },
          { title: "Then check", text: "Ask what would have to break for this test to fail. That answer is what it protects." }
        ]
      },
      takeaway: "A test protects only the behaviour it asserts — write it so it fails for the bug you fixed."
    }
  }
};
