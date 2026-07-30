const nodeOrder = ["Input", "Parse", "Process", "Validate", "Render", "Complete"];

const nodes = nodeOrder.map((name) =>
  Array.from(document.querySelectorAll(".node")).find(
    (node) => node.firstChild.textContent.trim() === name
  )
);
const progressValue = document.querySelector(".progress-value");
const progressBar = document.querySelector(".progress-row");
const statusMessage = document.querySelector(".status-message");
const heading = document.querySelector("h1");
const replayButton = document.querySelector(".replay-button");
const completeButton = document.querySelector(".complete-button");
const siteReplayButton = document.querySelector(".site-replay-button");

const steps = [
  { name: "Input", message: "Receiving workflow input..." },
  { name: "Parse", message: "Parsing incoming data..." },
  { name: "Process", message: "Executing core process..." },
  { name: "Validate", message: "Validating system output..." },
  { name: "Render", message: "Rendering final interface..." },
  { name: "Complete", message: "Workflow complete." }
];

let currentStep = 0;
let timer;

function alignTurnConnector() {
  const processNode = nodes.find((node) =>
    node.classList.contains("link-turn")
  );
  const validateNode = nodes.find(
    (node) => node.firstChild.textContent.trim() === "Validate"
  );

  if (!processNode || !validateNode) return;

  const link = processNode.querySelector(".node-link");
  const processRect = processNode.getBoundingClientRect();
  const validateRect = validateNode.getBoundingClientRect();

  const processCenter = processRect.top + processRect.height / 2;
  const validateCenter = validateRect.top + validateRect.height / 2;

  link.style.height = `${Math.max(0, validateCenter - processCenter)}px`;
}

function animateTurnSignal(node) {
  alignTurnConnector();

  const link = node.querySelector(".node-link");
  const packet = node.querySelector(".signal-packet");

  if (!link || !packet) return;

  packet.getAnimations().forEach((animation) => animation.cancel());
  packet.style.opacity = "1";

  const width = link.offsetWidth;
  const height = link.offsetHeight;
  const radius = Math.min(46, width / 2, height / 2);
  const points = [];
  const steps = 90;

  for (let i = 0; i <= steps; i += 1) {
    const progress = i / steps;
    const totalLength =
      (width - radius) +
      (Math.PI * radius / 2) +
      (height - radius * 2) +
      (Math.PI * radius / 2) +
      (width - radius);

    let distance = progress * totalLength;
    let x = 0;
    let y = 0;

    const topLine = width - radius;
    const firstArc = Math.PI * radius / 2;
    const sideLine = height - radius * 2;
    const secondArc = Math.PI * radius / 2;
    const bottomLine = width - radius;

    if (distance <= topLine) {
      x = distance;
      y = 0;
    } else if ((distance -= topLine) <= firstArc) {
      const angle = -Math.PI / 2 + distance / radius;
      x = width - radius + Math.cos(angle) * radius;
      y = radius + Math.sin(angle) * radius;
    } else if ((distance -= firstArc) <= sideLine) {
      x = width;
      y = radius + distance;
    } else if ((distance -= sideLine) <= secondArc) {
      const angle = distance / radius;
      x = width - radius + Math.cos(angle) * radius;
      y = height - radius + Math.sin(angle) * radius;
    } else {
      distance -= secondArc;
      x = width - radius - Math.min(distance, bottomLine);
      y = height;
    }

    points.push({
      transform: `translate(${x - 5}px, ${y - 5}px)`,
      opacity: 1
    });
  }

  const animation = packet.animate(points, {
    duration: 1050,
    easing: "ease-in-out",
    fill: "none"
  });

  animation.onfinish = () => {
    packet.style.opacity = "0";
  };
}

function renderStep(index) {
  nodes.forEach((node, nodeIndex) => {
    node.classList.remove("signal-active");
    node.classList.toggle("active", nodeIndex === index);
    node.classList.toggle("complete", nodeIndex < index);
  });

  if (index > 0) {
    const previousNode = nodes[index - 1];

    void previousNode.offsetWidth;
    previousNode.classList.add("signal-active");

    if (previousNode.classList.contains("link-turn")) {
      animateTurnSignal(previousNode);
    }
  }

  const progress = Math.round((index / (steps.length - 1)) * 100);

  progressValue.textContent = `${progress}%`;
  progressBar.setAttribute("aria-valuenow", progress);
  statusMessage.textContent = steps[index].message;
  heading.textContent = index === steps.length - 1
    ? "System ready"
    : "Initializing workflow";
}

function advanceWorkflow() {
  renderStep(currentStep);

  if (currentStep >= steps.length - 1) {
    clearInterval(timer);

    window.setTimeout(() => {
      const siteContent = document.querySelector(".site-content");
      siteContent.scrollTop = 0;
      document.body.classList.add("site-revealed");
      siteContent.setAttribute("aria-hidden", "false");
    }, 900);

    return;
  }

  currentStep += 1;
}

function startWorkflow() {
  clearInterval(timer);
  document.body.classList.remove("site-revealed");
  document.querySelector(".site-content").setAttribute("aria-hidden", "true");
  currentStep = 0;
  advanceWorkflow();
  timer = setInterval(advanceWorkflow, 1200);
}

alignTurnConnector();
window.addEventListener("resize", alignTurnConnector);
replayButton.addEventListener("click", startWorkflow);
siteReplayButton.addEventListener("click", startWorkflow);

completeButton.addEventListener("click", () => {
  clearInterval(timer);
  currentStep = steps.length - 1;
  renderStep(currentStep);

  window.setTimeout(() => {
    document.body.classList.add("site-revealed");
    document.querySelector(".site-content").setAttribute("aria-hidden", "false");
  }, 500);
});

startWorkflow();
