const nodeOrder = ["Input", "Parse", "Process", "Validate", "Render", "Complete"];

const nodes = nodeOrder.map((name) =>
  Array.from(document.querySelectorAll(".node")).find(
    (node) => node.firstChild.textContent.trim() === name
  )
);
const progressValue = document.querySelector(".progress-value");
const statusMessage = document.querySelector(".status-message");
const heading = document.querySelector("h1");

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

function renderStep(index) {
  nodes.forEach((node, nodeIndex) => {
    node.classList.toggle("active", nodeIndex === index);
    node.classList.toggle("complete", nodeIndex < index);
  });

  const progress = Math.round((index / (steps.length - 1)) * 100);

  progressValue.textContent = `${progress}%`;
  statusMessage.textContent = steps[index].message;
  heading.textContent = index === steps.length - 1
    ? "System ready"
    : "Initializing workflow";
}

function advanceWorkflow() {
  renderStep(currentStep);

  if (currentStep >= steps.length - 1) {
    clearInterval(timer);
    return;
  }

  currentStep += 1;
}

function startWorkflow() {
  clearInterval(timer);
  currentStep = 0;
  advanceWorkflow();
  timer = setInterval(advanceWorkflow, 1200);
}

startWorkflow();
