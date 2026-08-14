# Uploads, and what they cost to get wrong

An upload is the one place where a stranger writes to your infrastructure, and where the
product pays for the result every month afterwards. It gets a document of its own for the
same reason PostHog does: it takes data from outside and that deserves the room.

**This document belongs to the kernel.** It is overwritten by `bun run kernel:sync` and must
not be edited here — the mechanism is the same in every app. What is this app's own is which
formats it accepts, what it does with them and what it pays to keep them, and that decision
is recorded in `docs/guidelines.md`.

The kernel ships no upload module. That is deliberate and it follows a rule already written
down in `docs/stack.md`: **no module written before its caller.** A generic uploader with no
product behind it would be one abstraction at zero adoption, and the recipes below are short
enough that the first app to need one writes it against this page in an afternoon.

---

## The shape, and the third step is the one people forget

| | what runs | what it decides |
|---|---|---|
| 1 | a `mutation` calling `ctx.storage.generateUploadUrl()` | **who is allowed to upload at all** |
| 2 | the browser `POST`s the bytes straight to that URL | nothing. It is a pipe |
| 3 | a `mutation` recording the returned `storageId` on a document | **what the file belongs to** |

Between step 2 and step 3 the file exists, is billed, and **nothing in the database refers to
it.** A reader who closes the tab in that window leaves a blob behind that no query can reach
and no screen can show. This is not an edge case to handle later: it is the ordinary shape of
the mechanism, and the sweep in *Orphans* below is the answer to it.

**The bytes never go through the Worker, and never through a Convex function.** Not as a
base64 argument, not as an `httpAction` body. The numbers say why: a function argument is
capped at 16 MiB and at 5 MiB in a Node action, base64 inflates a payload by a third, and an
`httpAction` response is capped at 20 MiB. The direct `POST` has none of those ceilings. It
is also the only one of the three that does not spend Convex function time on carrying bytes.

---

## Authorise in the mutation that mints the URL, because there is nowhere else

The upload URL **expires in one hour** and carries no other protection. Anyone holding it can
write a file into your storage until it does, and Convex will not ask them who they are — the
whole of the access control happened in the mutation that produced the string.

Three rules follow, and none of them is optional.

**Never mint one for a caller you have not identified.** `ctx.auth.getUserIdentity()` at the
top, or the equivalent your app uses, and return early on null. A `generateUploadUrl` mutation
without an identity check is an open write endpoint on a paid resource.

**Mint it at the gesture, not in advance.** Not in a route loader, not on page load, not
alongside the form it might be used by. A URL fetched at render and used ten minutes later is
fifty minutes of exposure bought for nothing, and it lands in whatever captured the query.

**Rate limit it.** One identity should not be able to ask for a thousand URLs a minute, and
the cost of not caring is a storage bill rather than a slow page. `@convex-dev/rate-limiter`
is a Convex component and installs into `convex/convex.config.ts` beside Better Auth; a
counter on a table works too, and the point is that there is a ceiling rather than which
mechanism holds it.

---

## Everything the client says about the file is an assertion

This is the part that gets skipped, so it gets a table.

| | where it comes from | worth |
|---|---|---|
| `file.name` | the filesystem | a label. Never a path, never an identifier |
| `file.type` | the browser guessing from the extension | a hint |
| `file.size` before the upload | the browser | a hint |
| the `Content-Type` on the `POST` | **the caller chose it** | an assertion |
| `_storage.size` | Convex, after the write | measured |
| `_storage.sha256` | Convex, after the write | measured |
| `_storage.contentType` | the header from the `POST` | the same assertion, stored |

`accept="image/png"` on the input is a convenience for the file picker. It filters what the
dialog shows and it is not a control: the `POST` that matters is a `fetch` anybody can write
by hand.

So **validation happens after the upload, in step 3, and rejects by deleting.** Read the
metadata from the `_storage` system table, decide, and call `ctx.storage.delete()` on the way
out when the answer is no. Nothing was recorded, so nothing has to be undone.

```ts
const meta = await ctx.db.system.get("_storage", args.storageId);
if (!meta || meta.size > MAX_BYTES || !ACCEPTED.has(meta.contentType ?? "")) {
  await ctx.storage.delete(args.storageId);
  throw new ConvexError("That file was refused."); // say which of the two, on screen
}
```

`size` and `sha256` are the two facts on that document that nobody could have lied about.
`sha256` is worth more than integrity checking: it is free deduplication, and it is how you
notice the same file arriving a hundred times before the bill does.

### To be certain of the type, read the first bytes

The declared content type survives a `POST` unexamined, so an app that has to be sure reads
the file in an `action` and matches the signature. It is a handful of bytes and it is the
difference between a format allowlist and a format wish.

| | at offset 0 | and |
|---|---|---|
| JPEG | `FF D8 FF` | |
| PNG | `89 50 4E 47 0D 0A 1A 0A` | |
| GIF | `47 49 46 38` (`GIF8`) | |
| WebP | `52 49 46 46` (`RIFF`) | `57 45 42 50` (`WEBP`) at offset 8 |
| PDF | `25 50 44 46 2D` (`%PDF-`) | |
| HEIC, AVIF | anything | `66 74 79 70` (`ftyp`) at offset 4, brand at offset 8 |

**SVG has no signature, because it is text.** That is not a gap in the table, it is the
argument of the next section.

---

## The allowlist is a decision, and SVG is not on it

Name the accepted formats once, in the app rather than at each call site — `src/config/`
holds this kind of thing, and if there are enough of them to deserve a file the file is
`src/config/uploads.ts`. What must not happen is three screens disagreeing about whether a
GIF is a photograph.

**Refuse SVG.** An SVG is a document that can carry script, and it cannot be validated by
signature because it has none. Convex serves stored files from `*.convex.cloud`, a different
origin from the app, which contains the damage without ending it — that origin also answers
for the deployment. If a product genuinely has to accept SVG, then it is sanitised on the
server before it is stored, and it is served with `Content-Disposition: attachment` so a
browser downloads it instead of executing it. Neither of those is a line of configuration,
which is why the default is no.

The same reasoning covers the general case: **a mismatch between the extension, the declared
type and the signature is a rejection**, not something to reconcile. There is no benign reason
for a file called `.png` to begin with `%PDF-`.

---

## Compress on the client, before the upload

The person waiting is on a phone, on their uplink, and their uplink is the slowest link in
the chain. A 4 MB photograph from a modern camera is four seconds of waiting on a good
connection and thirty on a bad one, to store something the product will render at 800 px.
Compressing after the upload saves the storage and none of the wait, which is the half nobody
was complaining about.

```ts
// Orientation is passed explicitly. The default has changed over time and is not
// the same in every engine, and getting it wrong turns every photograph taken in
// portrait on a phone sideways — with nothing in the code to point at.
const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });

const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
const canvas = new OffscreenCanvas(
  Math.round(bitmap.width * scale),
  Math.round(bitmap.height * scale),
);
canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
bitmap.close();

const blob = await canvas.convertToBlob({ type: "image/webp", quality: 0.82 });
```

**Scale with `drawImage` rather than `createImageBitmap`'s `resizeWidth`.** The resize options
are the tidier code and their support is not uniform; a `drawImage` into a sized canvas is
supported everywhere and costs one line. `OffscreenCanvas` wants Safari 16.4 or newer, and a
plain `<canvas>` with `toBlob` is the same recipe for anything older.

**WebP is the encode target.** It is available in every browser this stack supports, it is
reliably a third smaller than JPEG at a matching quality, and AVIF — which would be smaller
again — cannot be produced by a canvas. Encoding it would mean shipping an encoder, which
costs more bundle than it saves bytes on the first upload.

**A canvas re-encode strips every piece of metadata, GPS included.** That is not a side
effect to work around, it is one of the reasons to do it: a photograph taken at home carries
the coordinates of the home. The corollary is a rule — **never upload the original alongside
the compressed copy "for quality".** That is the metadata back, at full size, and it is
usually written by somebody who did not know the first sentence.

**Do not recompress what the reader gets back.** A PDF, a spreadsheet, an export, anything the
product hands over again later: those are stored byte for byte. Lossy compression of a lossy
source is a second generation, and the reader did not ask for one.

Budgets to start from, and to argue with in `docs/guidelines.md` rather than per screen:

| | longest edge | quality | lands around |
|---|---|---|---|
| avatar | 512 px | 0.85 | 30 to 60 kB |
| a photograph in a list or a card | 1280 px | 0.82 | 100 to 200 kB |
| a photograph shown full width | 2048 px | 0.8 | 300 to 500 kB |
| anything the reader downloads again | untouched | | |

---

## Serving, and `getUrl` is public

`ctx.storage.getUrl()` returns a URL that **does not expire and carries no authentication.**
Anyone holding it reads the file. The only way to revoke it is to delete the file.

| the file is | serve it with | |
|---|---|---|
| public anyway | `ctx.storage.getUrl()` | the URL leaking costs nothing that was not already free |
| anybody's private data | an `httpAction` that checks the session on every request | it is the only thing that can check |

The second row is the one to get right the first time, because the first row is the example
in every tutorial. An avatar on a public profile is genuinely fine as a bearer URL. A
photograph in somebody's private library is not, and the failure is silent: it works, it is
fast, and it is one forwarded link away from being public forever.

**A storage URL is a credential and belongs where credentials belong.** Not in an analytics
event, not in a log line, not in an email body, not in an error message. Those are the four
places a URL outlives the session that produced it.

---

## Deletion, and the orphans

**Deleting a document deletes its blob, in the same mutation.** A `storageId` that no row
points at is invisible to every query in the product and is billed every month until somebody
reads a dashboard. There is no cascade in Convex, so the two writes sit next to each other in
the same handler or the second one never happens.

That is the deletion you meant. The orphans are the ones you did not, and the mechanism
produces them by construction: every upload that reached step 2 and never reached step 3.
A closed tab, a lost connection, a validation that rejected, a mutation that threw.

**So there is a cron.** Weekly is enough, and the shape is fixed:

```
for each document in _storage
  older than a generous window — 24 hours, comfortably past any upload in flight
  whose id no table references
    delete it
```

Two things about that window. It must be **generous**, because a sweep that races an upload
in progress deletes a file somebody is waiting on, and that failure is intermittent and
therefore expensive to find. And the reference check must cover **every** table that holds a
`v.id("_storage")` — the day a second one is added and the sweep is not updated, the sweep
starts deleting live files. Deriving the list from the schema rather than writing it twice is
the version of this that survives.

**Never delete on read**, and never trust the client to say it abandoned an upload. A reader
who does not come back does not send anything.

---

## The numbers

Convex's, not this document's opinion. They are what the rules above are derived from.

| | |
|---|---|
| upload URL validity | 1 hour |
| upload `POST` timeout | 2 minutes |
| file size through the upload URL | not limited by Convex |
| `httpAction` response body | 20 MiB |
| function argument | 16 MiB, and 5 MiB into a Node action |
| function return value | 16 MiB |
| file storage included | 1 GB on the free and starter plans, 100 GB on pro |

**The real ceiling is the two minute timeout, and it is a bandwidth limit rather than a size
one.** 10 MB over a 1 Mbit/s uplink is eighty seconds, which passes; the same file on a train
does not. So the number an app enforces is not derived from a Convex limit at all — it is
derived from what its readers are on. Enforce it on the client so the reader is told before
they wait, and again in step 3 because the client's figure was an assertion.

---

## Deliberately not here

| | |
|---|---|
| **Resumable and chunked uploads** | tus, multipart, byte-range resume. They exist for files that take minutes, and compression at source is how this stack avoids having any. An app that genuinely uploads video needs them and needs a different backend for it |
| **A server-side image pipeline** | thumbnails, variants, a transform URL. One well-sized upload beats four derivatives nobody invalidates, and the day a product needs breakpoints it needs a CDN with a transform, not a Convex action decoding PNGs |
| **Virus scanning** | it is a service and a subscription, and it is warranted the day one reader can download what another uploaded. Until then it is theatre |
| **Presigned S3, R2, or any second bucket** | one storage. A second one is a second lifecycle, a second bill and a second set of orphans, and it earns its place only against a limit above that is actually binding |
| **A general upload queue** | progress bars, retries, drag and drop everywhere. Products need one upload at a time, at a gesture, and the queue arrives when a screen has been shown to need it |

---

## Checklist for an app accepting its first upload

1. Write down what it accepts and what it costs, in `docs/guidelines.md`. Formats, the size
   ceiling and the reasoning behind it, whether the files are public or private.
2. The `generateUploadUrl` mutation checks the identity, and is rate limited.
3. The client compresses before it uploads, with `imageOrientation: "from-image"` passed
   explicitly.
4. Step 3 reads `_storage` and rejects by deleting. Size and content type at minimum, the
   signature if the format matters.
5. Private files are served by an `httpAction`, never by `getUrl`.
6. Every deletion of a document deletes its blob in the same mutation.
7. The orphan sweep exists, with a window of at least 24 hours, and it knows about every
   table holding a storage id.
8. Check it: upload a photograph taken in portrait on a phone, and look at it. That one test
   catches the orientation bite, the compression budget and the serving path at once.
