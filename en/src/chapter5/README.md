# Generics, Traits, and Lifetimes

This chapter is about **abstraction**: writing code just once when "the details differ but the idea is the same".

- **Generics** let the same code work for many types.
- **`trait`s** describe what a type is able to do, so that generic code knows what it can rely on.
- **Lifetimes** describe how long a reference can be used, so that the compiler can check more complicated borrowing.
- **Smart pointers** offer different ways of owning things, for when the earlier rules aren't enough.

This is the chapter with the most content, and it's also the key to reading the standard library and other people's programs. There's no need to remember everything at once. If you know what problem each thing solves, and can recognize it when you see it later, you've got what you came for.
