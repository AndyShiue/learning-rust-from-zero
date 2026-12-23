# Multithreading

So far, our programs have only done one thing at a time. But a computer has many cores, and can really do many things at the same time. In this chapter, we learn how to have a program work on several things in parallel.

In many languages, multithreading is notorious for being hard to write, because there's a kind of mistake that comes and goes and is very hard to find. Rust's ownership and borrowing rules happen to stop the most troublesome kind at compile time. You'll see the rules we learned earlier come into their own here.
