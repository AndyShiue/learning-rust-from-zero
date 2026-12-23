# Afterword

Finishing this tutorial doesn't mean that you've mastered computer science. What you've learned is the broad outlines of how the Rust programming language is designed, and how to write Rust programs. I simplified many concepts, so that people who had never written a program before could keep reading.

If you'd like to study programming in greater depth, my first recommendation is to learn **data structures**, whether by taking a university course, reading books, or finding other tutorials online. This tutorial says almost nothing about data structures and computational complexity. They'll tell you why, for the very same task, some ways of writing it are fast and some are slow.

This tutorial also devotes very little space to `unsafe`. If you want to know more, I recommend [*The Rustonomicon*](https://doc.rust-lang.org/nomicon/). It's entirely about the rules you have to follow when writing `unsafe` Rust, and the traps that are easy to fall into. Although it's still incomplete, and may never be complete, it's one of the best resources on the subject.

If you want to get closer to low-level hardware, you may also need to learn a programming language such as C, since the vast majority of commonly used languages can communicate with C through an FFI.

But perhaps you're like me, and are more interested in programming languages themselves than in hardware. In that case, you may want to explore languages that lean more toward academia, such as the purely functional Haskell, or even Agda or Lean, which can be used for mathematical proofs. The ideas behind their design are very different from Rust's, but Rust has borrowed quite a lot from them, so the time you've spent on Rust hasn't gone to waste. Who knows? Maybe those are the languages that will be popular in the future.

It's a little late to say this, but at the very end, I'd like to thank my family for letting me learn what I wanted to learn, and complete this tutorial.
