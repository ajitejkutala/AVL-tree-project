## Time Complexity of Key BST Operations

For a Binary Search Tree (BST) with $n$ nodes:

- **Search, Insert, Delete**
  - **Best / Average (for a “random‑shaped” or balanced‑ish BST)**: $O(\log n)$
  - **Worst case (highly skewed / like a linked list)**: $O(n)$  
  - Reason: the cost is proportional to the **height** of the tree. In the worst case, the height becomes $n$.

- **Traversals (inorder, preorder, postorder)**  
  - Always **$O(n)$** – each node is visited exactly once.

When a BST degenerates (e.g., inserting sorted data into an unbalanced BST), all the “fast” $O(\log n)$ operations degrade to $O(n)$.

---

## Why Do We Need a Balanced BST?

- **Goal**: keep the tree height close to $\log_2 n$ so that search/insert/delete stay **$O(\log n)$** in the worst case.
- **Unbalanced BST problems**:
  - Can become a **chain** (height $\approx n$), so operations become linear.
  - Performance becomes highly dependent on input order.
- **Balanced BSTs (like AVL, Red‑Black)** automatically **restructure** themselves on updates to:
  - Limit the height to $O(\log n)$.
  - Provide **predictable** worst‑case performance.

---

## Introduction to AVL Trees and Imbalance Detection

- **AVL Tree**: a self‑balancing BST where, for every node:
  - $\text{balance factor (BF)} = \text{height(left subtree)} - \text{height(right subtree)}$
  - The AVL **invariant**: $-1 \le \text{BF} \le 1$ for every node.

- **How imbalance is detected**
  - After every **insertion** or **deletion**, heights are recomputed while returning back up the recursion.
  - For each node, compute BF:
    - If **BF is -1, 0, or +1** → node is **balanced**.
    - If **BF is -2 or +2** → node is **unbalanced** and needs a rotation.

---

## Four Types of Imbalance and How to Fix Them

Imbalance is classified based on:
- Which side (left/right) is heavier at the unbalanced node, and
- Whether the new key was inserted in the child’s left or right subtree.

### 1. LL (Left–Left) Imbalance
- **Pattern**: Node is **left‑heavy** (BF = +2) and new key is inserted into the **left child’s left subtree**.
- **Fix**: **Single Right Rotation** around the unbalanced node.
- **Effect**: Promotes the left child and pushes the unbalanced node down to the right.

### 2. LR (Left–Right) Imbalance
- **Pattern**: Node is **left‑heavy** (BF = +2) and new key is inserted into the **left child’s right subtree**.
- **Fix**: **Double Rotation (Left–Right)**:
  1. **Left rotation** on the left child.
  2. **Right rotation** on the unbalanced node.
- **Effect**: Brings the “inner” grandchild up as the new root of this subtree.

### 3. RR (Right–Right) Imbalance
- **Pattern**: Node is **right‑heavy** (BF = -2) and new key is inserted into the **right child’s right subtree**.
- **Fix**: **Single Left Rotation** around the unbalanced node.
- **Effect**: Promotes the right child and pushes the unbalanced node down to the left.

### 4. RL (Right–Left) Imbalance
- **Pattern**: Node is **right‑heavy** (BF = -2) and new key is inserted into the **right child’s left subtree**.
- **Fix**: **Double Rotation (Right–Left)**:
  1. **Right rotation** on the right child.
  2. **Left rotation** on the unbalanced node.
- **Effect**: Again, the “inner” grandchild becomes the new root of this subtree.

In all four cases, rotations restore the AVL invariant and keep the height $O(\log n)$.

---

## AVL Trees vs. Red‑Black Trees: When to Use Which?

### AVL Trees
- **Balance strictness**: **Stricter** – BF is always in $\{-1, 0, +1\}$.
- **Height**: Typically **shorter** than a Red‑Black Tree for the same $n$.
- **Search performance**: Usually **faster lookups** (fewer comparisons) due to better height.
- **Updates (insert/delete)**:
  - May require **more rotations** and rebalancing steps.
  - Good when **reads are much more frequent than writes**.
- **Use AVL when**:
  - You need **very fast and predictable search**.
  - Read‑heavy workloads, e.g., in‑memory indexes where updates are relatively rare.

### Red‑Black Trees
- **Balance strictness**: **Looser** – allows a bit more height imbalance, but still guarantees $O(\log n)$ height.
- **Height**: Slightly taller than AVL on average, but with fewer structure changes.
- **Updates (insert/delete)**:
  - Typically **fewer rotations** than AVL.
  - Good when you have **frequent inserts and deletes**.
- **Use Red‑Black when**:
  - You have **write‑heavy** or **mixed** workloads.
  - You want simpler, faster insert/delete with acceptable search time.
  - Common in language libraries (`std::map` / `TreeMap` style structures).

**Summary**:
- **AVL**: tighter balance → best for **fast searches**, read‑heavy.
- **Red‑Black**: fewer rotations → better for **frequent updates**, general‑purpose balanced BST. 
