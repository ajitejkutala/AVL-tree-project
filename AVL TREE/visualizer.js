// Visualizes the AVL tree using SVG and the steps recorded during insertion.

(function () {
  const svg = document.getElementById("treeSvg");
  const operationLog = document.getElementById("operationLog");
  const preorderOutput = document.getElementById("preorderOutput");
  const insertInput = document.getElementById("insertInput");
  const insertBtn = document.getElementById("insertBtn");
  const autoPlayBtn = document.getElementById("autoPlayBtn");
  const resetBtn = document.getElementById("resetBtn");
  const showHeightsCheckbox = document.getElementById("showHeights");
  const showBFCheckbox = document.getElementById("showBF");
  const showRotationsCheckbox = document.getElementById("showRotations");

  let root = null;
  // For auto-play (full animated sequence)
  let pendingValues = [];
  let currentSteps = [];
  let currentStepIndex = 0;
  let autoPlayTimer = null;
  const STEP_DELAY = 800; // ms per step for animations
  // For manual insert (one key per click)
  let manualValues = [];
  let manualIndex = 0;
  let lastInputText = "";
  let lastInsertedKey = null;
  let lastUnbalancedKey = null;
  let lastRotatedKeys = [];

  function log(message, append = true) {
    if (!append) {
      operationLog.textContent = message;
      return;
    }
    operationLog.textContent += (operationLog.textContent ? "\n" : "") + message;
    operationLog.scrollTop = operationLog.scrollHeight;
  }

  function parseValues(text) {
    return text
      .split(/[\s,]+/)
      .map((t) => t.trim())
      .filter((t) => t.length > 0)
      .map((t) => Number(t))
      .filter((n) => !Number.isNaN(n));
  }

  function resetVisualization(silent = false) {
    root = null;
    pendingValues = [];
    currentSteps = [];
    currentStepIndex = 0;
    manualValues = [];
    manualIndex = 0;
    lastInputText = "";
    lastInsertedKey = null;
    lastUnbalancedKey = null;
    lastRotatedKeys = [];
    clearInterval(autoPlayTimer);
    autoPlayTimer = null;
    autoPlayBtn.textContent = "Auto Play";
    if (!silent) {
      log("Tree cleared. Enter values and click Insert.", false);
    } else {
      // clear log without adding extra text
      operationLog.textContent = "";
    }
    updatePreorder();
    renderTree();
  }

  function scheduleInsertion(values) {
    pendingValues = values;
    currentSteps = [];
    currentStepIndex = 0;
    lastInsertedKey = null;
    lastUnbalancedKey = null;
    lastRotatedKeys = [];

    if (pendingValues.length === 0) {
      log("No valid numbers found to insert.", false);
      return false;
    }

    const next = pendingValues.shift();
    const result = window.AVL.insertWithSteps(root, next);
    root = result.root;
    currentSteps = result.steps;
    currentStepIndex = 0;
    lastInsertedKey = next;
    log(`Start inserting ${next}.`, false);
    updatePreorder();
    renderTree();
    return true;
  }

  // Runs a single logical step. Returns true if work was done, false if finished.
  function applyCurrentStep() {
    if (!currentSteps || currentStepIndex >= currentSteps.length) {
      // finished this key; move to next if any
      if (pendingValues.length > 0) {
        const next = pendingValues.shift();
        const result = window.AVL.insertWithSteps(root, next);
        root = result.root;
        currentSteps = result.steps;
        currentStepIndex = 0;
        lastInsertedKey = next;
        lastUnbalancedKey = null;
        lastRotatedKeys = [];
        log(`\nStart inserting ${next}.`, true);
        updatePreorder();
        renderTree();
        return true;
      } else {
        log("Insertion sequence completed.", true);
        return false;
      }
      return false;
    }

    const step = currentSteps[currentStepIndex++];

    // Update highlight context
    lastUnbalancedKey = null;
    lastRotatedKeys = [];

    switch (step.type) {
      case "insert-node":
        lastInsertedKey = step.key;
        log(step.message, true);
        break;
      case "traverse":
        lastInsertedKey = step.key;
        log(step.message, true);
        break;
      case "update-height":
        log(step.message, true);
        break;
      case "rotation":
        if (showRotationsCheckbox.checked) {
          lastUnbalancedKey = step.unbalancedKey;
          lastRotatedKeys = [step.pivot, step.child];
        }
        log(step.message, true);
        break;
      case "duplicate":
        log(step.message, true);
        break;
      default:
        break;
    }

    updatePreorder();
    renderTree();
    return true;
  }

  function updatePreorder() {
    const values = window.AVL.preorder(root);
    preorderOutput.textContent = values.length ? values.join(" ") : "(empty)";
  }

  // Layout and drawing
  function computeLayout(root) {
    const nodes = [];
    const edges = [];
    if (!root) return { nodes, edges };

    const levels = [];

    function traverse(node, depth) {
      if (!node) return;
      if (!levels[depth]) levels[depth] = [];
      levels[depth].push(node);
      traverse(node.left, depth + 1);
      traverse(node.right, depth + 1);
    }

    traverse(root, 0);

    const width = svg.clientWidth || 800;
    const height = svg.clientHeight || 400;
    const levelHeight = Math.min(100, Math.max(70, height / (levels.length + 1)));
    const topPadding = 40;

    const nodePositions = new Map();

    function assignPositions(node, depth, xMin, xMax) {
      if (!node) return;
      const x = (xMin + xMax) / 2;
      const y = topPadding + depth * levelHeight;
      nodePositions.set(node, { x, y });
      if (node.left) {
        assignPositions(node.left, depth + 1, xMin, x - 40);
      }
      if (node.right) {
        assignPositions(node.right, depth + 1, x + 40, xMax);
      }
    }

    assignPositions(root, 0, 40, width - 40);

    function build(node) {
      if (!node) return;
      const pos = nodePositions.get(node);
      nodes.push({ node, x: pos.x, y: pos.y });
      if (node.left) {
        const lp = nodePositions.get(node.left);
        edges.push({ x1: pos.x, y1: pos.y, x2: lp.x, y2: lp.y });
        build(node.left);
      }
      if (node.right) {
        const rp = nodePositions.get(node.right);
        edges.push({ x1: pos.x, y1: pos.y, x2: rp.x, y2: rp.y });
        build(node.right);
      }
    }

    build(root);
    return { nodes, edges };
  }

  function clearSvg() {
    while (svg.firstChild) {
      svg.removeChild(svg.firstChild);
    }
  }

  function renderTree() {
    clearSvg();
    const { nodes, edges } = computeLayout(root);

    // Draw edges
    for (const e of edges) {
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("x1", e.x1);
      line.setAttribute("y1", e.y1);
      line.setAttribute("x2", e.x2);
      line.setAttribute("y2", e.y2);
      line.setAttribute("class", "tree-edge");
      svg.appendChild(line);
    }

    // Draw nodes
    const showHeights = showHeightsCheckbox.checked;
    const showBF = showBFCheckbox.checked;

    for (const { node, x, y } of nodes) {
      const group = document.createElementNS("http://www.w3.org/2000/svg", "g");

      const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      circle.setAttribute("cx", x);
      circle.setAttribute("cy", y);
      circle.setAttribute("r", 18);
      circle.setAttribute("class", "tree-node-circle");

      // Color depending on status
      let fill = "#22c55e";
      if (node.data === lastInsertedKey) fill = "#0ea5e9";
      if (node.data === lastUnbalancedKey) fill = "#ea580c";
      if (lastRotatedKeys.includes(node.data)) fill = "#ef4444";
      circle.setAttribute("fill", fill);

      const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
      text.setAttribute("x", x);
      text.setAttribute("y", y + 3);
      text.setAttribute("text-anchor", "middle");
      text.setAttribute("class", "tree-node-label");
      text.textContent = String(node.data);

      group.appendChild(circle);
      group.appendChild(text);

      if (showHeights || showBF) {
        const metaText = document.createElementNS("http://www.w3.org/2000/svg", "text");
        metaText.setAttribute("x", x);
        metaText.setAttribute("y", y - 24);
        metaText.setAttribute("text-anchor", "middle");
        metaText.setAttribute("class", "tree-node-label tree-node-meta");
        const bf = window.AVL.getBF(node);
        const parts = [];
        if (showHeights) parts.push(`h=${node.h}`);
        if (showBF) parts.push(`bf=${bf}`);
        metaText.textContent = parts.join(" ");
        group.appendChild(metaText);
      }

      svg.appendChild(group);
    }
  }

  // Event handlers
  insertBtn.addEventListener("click", () => {
    // Manual mode: one value inserted (with balancing) per click, no auto animation
    const text = insertInput.value;
    const values = parseValues(text);
    if (!values.length) {
      log("Please enter at least one number to insert.", false);
      return;
    }

    // Stop any running auto-play, but keep the current tree
    clearInterval(autoPlayTimer);
    autoPlayTimer = null;
    autoPlayBtn.textContent = "Auto Play";

    // If user changed the input sequence, start over on a fresh tree
    if (text !== lastInputText) {
      resetVisualization(true);
      lastInputText = text;
      manualValues = values;
      manualIndex = 0;
      log(`New sequence: ${manualValues.join(" ")}`, false);
    }

    if (manualIndex >= manualValues.length) {
      log("All values from the current sequence have already been inserted.", false);
      return;
    }

    const key = manualValues[manualIndex++];
    const result = window.AVL.insertWithSteps(root, key);
    root = result.root;

    // Update highlights based on the last rotation step (if any)
    lastInsertedKey = key;
    lastUnbalancedKey = null;
    lastRotatedKeys = [];
    operationLog.textContent = ""; // show only operations for this insertion
    for (const step of result.steps) {
      if (step.type === "rotation" && showRotationsCheckbox.checked) {
        lastUnbalancedKey = step.unbalancedKey || null;
        lastRotatedKeys = [step.pivot, step.child].filter((x) => x !== undefined);
      }
      log(step.message || "", true);
    }

    updatePreorder();
    renderTree();
  });

  autoPlayBtn.addEventListener("click", () => {
    const values = parseValues(insertInput.value);
    if (!values.length) {
      log("Please enter at least one number to insert.", false);
      return;
    }
    // Always restart sequence from current input on a fresh tree
    resetVisualization(true);
    clearInterval(autoPlayTimer);
    autoPlayTimer = null;
    log(`Auto Play started for sequence: ${values.join(" ")}`, false);
    if (!scheduleInsertion(values)) return;
    autoPlayBtn.textContent = "Auto Play (running)";
    autoPlayTimer = setInterval(() => {
      const didWork = applyCurrentStep();
      if (!didWork) {
        clearInterval(autoPlayTimer);
        autoPlayTimer = null;
        autoPlayBtn.textContent = "Auto Play";
      }
    }, STEP_DELAY);
  });

  resetBtn.addEventListener("click", () => {
    resetVisualization();
  });

  window.addEventListener("resize", () => {
    renderTree();
  });

  // Initial state
  resetVisualization();
})();

