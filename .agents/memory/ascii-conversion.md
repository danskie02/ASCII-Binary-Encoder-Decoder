---
name: ASCII conversion
description: Product rules for the text-to-binary converter.
---

The converter must treat "ASCII binary" as standard ASCII bytes: each accepted character is in the 0–127 range and is rendered as an 8-bit binary value. Non-ASCII input should be rejected explicitly rather than coerced or silently truncated. Decoding accepts space-separated groups of exactly eight binary digits and rejects malformed groups.

**Why:** Unicode characters do not have a single standard ASCII byte representation, so accepting them would make the tool's output misleading.

**How to apply:** Preserve the stateless conversion flow unless the product later adds an explicit history or account feature; then persistence can be evaluated separately.