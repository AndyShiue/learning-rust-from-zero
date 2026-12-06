# ANALOGIES.md — The Book's Analogies

> **AI, this document supplements `GUIDE.md`.** Read it when explaining a concept or reaching for an analogy.

The book's signature analogies, with where each appears:

- **Slices and `&str` = a window** (Ch. 2, Ep. 13 and 15): a slice doesn't copy the data out; it points at a stretch of the original array. Like looking into a room through a window — the things are still in the room.
- **Ownership = a keychain** (Ch. 4, Ep. 1): every value has a keychain, and a keychain can be in only one person's hands; hand it over and it's gone.
- **`clone` = get a new keychain that works just like the original, while making sure it causes no trouble** (Ch. 4, Ep. 1): most types do it by buying a new safe, putting a `clone` of the contents inside, and cutting a new key (a recursive definition — with plain contents, the result is two fully independent sets); `Rc`/`Arc` are the exception — they really just cut an extra key and bump the count, without replicating the safe's contents (see Ch. 5, Ep. 22 for `Rc` and Ch. 9, Ep. 6 for `Arc`).
- **Data race** (Ch. 4, Ep. 1): two people fiddling with the contents of the same safe at the same time ends badly.
- **`trait` = a spec sheet** (Ch. 4, Ep. 2): to meet the spec, a type must provide the features the sheet lists.
- **Borrowing** (Ch. 4, Ep. 7): lending the keychain to many people to look at (`&`) is fine; lending it to two people to modify at once (`&mut`), one adding a key while the other removes it, makes the result unpredictable.
- **What the keychain really means** (revealed in Ch. 4, Ep. 9): the charms on the keychain = data carried directly on it, which is why integers are `Copy`; the key = the information that lets the program find the safe later; the safe = data stored separately on the heap. A move hands over the key and the charms together, and the safe stays where it is. Before Ch. 4, Ep. 9, don't map the analogy onto the heap; "the key is a pointer" first shows up with `Box` in Ch. 5, Ep. 21 and is stated outright in Ch. 9, Ep. 3.
- **`Box` and `Rc`** (Ch. 5, Ep. 21–22): a `Box` is the one key to a safe, and moving it hands that key over. An `Rc` is a safe that allows several keys: `.clone()` cuts another key and bumps the counter, and the safe is cleared away only when the last key is gone. Since everyone can only look, the conflict Chapter 4 worried about can't happen.
- **Concurrency vs. parallelism = baristas** (Ch. 12, Ep. 2): one barista taking another table's order while the coffee machine brews is concurrency; a shop with several baristas, each covering a table at the same time, is parallelism.
- A few small ones: recursion, and the way each `.map()` or `.filter()` call wraps another layer around an iterator, are like Russian nesting dolls (Ch. 2, Ep. 10; Ch. 6, Ep. 15); `mod`s are like folders (Ch. 7, Ep. 2); nested pattern matching is like peeling an onion (Ch. 3, Ep. 14).

Reuse these as they stand, but don't use an analogy's full version before the reader has reached the episode that gives it. You are free to reach for one of your own too, but an analogy is a helper — make the plain explanation work first, and don't stretch for a comparison that doesn't quite fit.
