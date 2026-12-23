# The Stack and the Heap

## Goal of This Episode

Learn where in memory data is kept, and match the keychain analogy to a real computer.

## Main Text

**Memory** is where a program keeps its data while it runs. You can think of it as a long row of small numbered boxes, each holding 1 byte. A program uses it in two ways.

### The Stack: Comes and Goes with Functions

Every time a function is called, the program prepares some space for it to keep its local variables. When the function ends, all of that space is taken back at once. Calls pile up like a stack of plates: new ones go on top, and they come off from the top as well. That's why it's called the **stack**:

```ignore
   (1)          (2)          (3)

             +------+
             | add  |
+------+     +------+     +------+
| main |     | main |     | main |
+------+     +------+     +------+
```

Each box holds the variables of one function. (1) At first, there's only `main`. (2) `main` calls `add`, which goes on top. (3) `add` ends, and its box is taken away.

The stack is very fast, but it comes with a condition: **how much space** each variable takes must be known at compile time. An `i32` is always 4 bytes, `[i32; 5]` is always 20, and the tuples and `struct`s built out of them can be worked out too. So all the values we used in the first three chapters could go straight on the stack.

### The Heap: Ask for as Much as You Need

How long will the string typed in by the user be? There's no way to know at compile time. Data like this goes on the **heap**: while running, the program sees how much space it needs and asks for a piece that size. It has to be given back after use, just like the safe in the last episode.

Space on the heap has no variable name; the program only gets its **location**. So that location has to be recorded on the stack, or the data couldn't be found:

```ignore
The value on the stack
|-- location ---> the user's string, on the heap
+-- length
```

### So What Exactly Is the Keychain?

- **The keychain**: a value on the stack, owned by a variable.
- **The safe**: data on the heap.
- **The key**: the location recorded on the stack; you need it to find the safe.
- **The small charms on the keychain**: data sitting directly on the stack, such as an `i32`. It's right there with you, with no safe to go with it.

Some keychains have nothing but charms, like `i32` and `bool`. Others carry a key, like `String`, which we'll learn about in the next episode. The difference matters: a keychain with only charms can be copied as many times as you like without any trouble, because there's no safe to return.

## Recap

- The **stack** holds the local variables of functions; their sizes are known at compile time, and they're all taken back when the function ends.
- The **heap** holds data whose size is only known at runtime; it has to be requested separately and given back after use.
- To use data on the heap, its location is recorded on the stack.
- The keychain is a value on the stack, the key is a location, the safe is data on the heap, and the charms are data you carry with you directly.
