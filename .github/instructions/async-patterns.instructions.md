---
name: "Async Patterns"
description: "Use when writing or refactoring backend route handlers, middleware, or any Express code. Ensures consistent async/await usage and proper error propagation. Refactor existing sync handlers to async when this instruction is referenced."
applyTo: "backend/routes/**/*.js"
---

# Async Patterns — Backend Route Guidelines

## Rule: All route handlers must be `async` functions

Every Express route handler and middleware function must be declared with `async`, even if it currently contains no awaited calls. This ensures consistent error propagation via `next(err)` and makes future additions safe.

**✅ Do this:**
```js
router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const board = getBoard(req.params.id);
    res.json(board);
  } catch (err) {
    next(err);
  }
});
```

**❌ Not this:**
```js
router.get('/:id', requireAuth, (req, res) => {
  const board = getBoard(req.params.id);
  res.json(board);
});
```

## Rule: Always wrap the handler body in `try/catch` and call `next(err)`

Never let errors throw unhandled inside a route. Pass all errors to `next(err)` so the central error handler in `server.js` handles them consistently.

```js
async (req, res, next) => {
  try {
    // handler logic
  } catch (err) {
    next(err);
  }
}
```

## ⚠️ Exception: `db.js` query calls must stay synchronous

`better-sqlite3` is a **synchronous** SQLite driver by design. Do **not** add `await` or wrap calls in `Promise` around functions imported from `db.js`. They are intentionally sync and will break if treated as async.

```js
// ✅ Correct — db.js functions are sync, call them directly
const card = getCard(id);

// ❌ Wrong — do not await db.js calls
const card = await getCard(id);
```

The `async` keyword on the handler is still required (for `try/catch` + `next(err)` consistency), even though the db calls inside are synchronous.

## Refactoring checklist

When this instruction is referenced with an existing file, refactor it as follows:

1. Add `async` to every route callback that is missing it.
2. Wrap each handler body in `try { ... } catch (err) { next(err); }` if not already present.
3. Remove any `.then()` / `.catch()` chains on route handlers — replace with `async/await`.
4. Do **not** add `await` to calls imported from `db.js`.
5. Ensure `next` is included as the third parameter on every handler signature.
6. Do not change the logic, response shapes, status codes, or middleware order — only the async structure.
