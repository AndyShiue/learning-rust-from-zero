# Structs, Enums, and Pattern Matching

So far, we've only been able to describe things with numbers, strings, and `bool`s. But things in the real world aren't that simple. A robot has a position and a battery level; a command might be "move forward", "turn", or "stop".

This chapter teaches you how to **design types of your own**. A `struct` puts related data together into one thing, an `enum` lists every possibility for something, and `match` does different things for different possibilities.

None of this makes your program calculate any faster, but it's the first step in software design. When the types are designed well, a program reads like a description of the thing itself. And when people read someone else's program, the types are often where they start.

This chapter has four parts: first `struct`s and their functions, then `enum`s and basic `match`, then the many ways to write patterns, and finally the places besides `match` where patterns can be used.
