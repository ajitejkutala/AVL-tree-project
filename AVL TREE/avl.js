// Pure AVL tree implementation in JavaScript.
// This closely follows your Java version, but returns "steps" for visualization.

class AVLNode {
  constructor(data) {
    this.data = data;
    this.h = 1;
    this.left = null;
    this.right = null;
  }
}

function height(node) {
  return node ? node.h : 0;
}

function updateHeight(node) {
  if (!node) return;
  node.h = 1 + Math.max(height(node.left), height(node.right));
}

function getBF(node) {
  if (!node) return 0;
  return height(node.left) - height(node.right);
}

// Rotations
function rightRotate(y) {
  const x = y.left;
  const T2 = x.right;

  // Perform rotation
  x.right = y;
  y.left = T2;

  // Update heights
  updateHeight(y);
  updateHeight(x);

  return x;
}

function leftRotate(x) {
  const y = x.right;
  const T2 = y.left;

  // Perform rotation
  y.left = x;
  x.right = T2;

  // Update heights
  updateHeight(x);
  updateHeight(y);

  return y;
}

// Insert with recording of operations for visualization
function insertWithSteps(root, key) {
  const steps = [];

  function recurse(node, key) {
    if (!node) {
      const newNode = new AVLNode(key);
      steps.push({
        type: "insert-node",
        key,
        message: `Insert ${key} as a new leaf node.`,
        highlightKey: key,
      });
      return newNode;
    }

    if (key < node.data) {
      steps.push({
        type: "traverse",
        key,
        message: `Go left from ${node.data} to insert ${key}.`,
        highlightKey: node.data,
      });
      node.left = recurse(node.left, key);
    } else if (key > node.data) {
      steps.push({
        type: "traverse",
        key,
        message: `Go right from ${node.data} to insert ${key}.`,
        highlightKey: node.data,
      });
      node.right = recurse(node.right, key);
    } else {
      steps.push({
        type: "duplicate",
        key,
        message: `Key ${key} already exists. Skipping duplicate insertion.`,
        highlightKey: node.data,
      });
      return node;
    }

    // Update height and check balance
    updateHeight(node);
    const bf = getBF(node);

    steps.push({
      type: "update-height",
      key,
      nodeValue: node.data,
      height: node.h,
      bf,
      message: `Update height of ${node.data} to ${node.h}, BF = ${bf}.`,
      highlightKey: node.data,
    });

    // Handle rotations based on bf and key
    // Left heavy
    if (bf > 1) {
      // LL case
      if (key < node.left.data) {
        steps.push({
          type: "rotation",
          rotation: "right",
          case: "LL",
          pivot: node.data,
          child: node.left.data,
          message: `Node ${node.data} is left-heavy (BF=${bf}) and key ${key} is in left-left. Perform single right rotation (LL case).`,
          unbalancedKey: node.data,
        });
        return rightRotate(node);
      }
      // LR case
      if (key > node.left.data) {
        steps.push({
          type: "rotation",
          rotation: "left-right",
          case: "LR",
          pivot: node.data,
          child: node.left.data,
          message: `Node ${node.data} is left-heavy (BF=${bf}) and key ${key} is in left-right. Perform left rotation on child, then right rotation on ${node.data} (LR case).`,
          unbalancedKey: node.data,
        });
        node.left = leftRotate(node.left);
        return rightRotate(node);
      }
    }

    // Right heavy
    if (bf < -1) {
      // RR case
      if (key > node.right.data) {
        steps.push({
          type: "rotation",
          rotation: "left",
          case: "RR",
          pivot: node.data,
          child: node.right.data,
          message: `Node ${node.data} is right-heavy (BF=${bf}) and key ${key} is in right-right. Perform single left rotation (RR case).`,
          unbalancedKey: node.data,
        });
        return leftRotate(node);
      }
      // RL case
      if (key < node.right.data) {
        steps.push({
          type: "rotation",
          rotation: "right-left",
          case: "RL",
          pivot: node.data,
          child: node.right.data,
          message: `Node ${node.data} is right-heavy (BF=${bf}) and key ${key} is in right-left. Perform right rotation on child, then left rotation on ${node.data} (RL case).`,
          unbalancedKey: node.data,
        });
        node.right = rightRotate(node.right);
        return leftRotate(node);
      }
    }

    return node;
  }

  const newRoot = recurse(root, key);
  return { root: newRoot, steps };
}

function preorder(root, acc = []) {
  if (!root) return acc;
  acc.push(root.data);
  preorder(root.left, acc);
  preorder(root.right, acc);
  return acc;
}

// Expose on window for visualizer
window.AVL = {
  AVLNode,
  insertWithSteps,
  preorder,
  height,
  getBF,
};

