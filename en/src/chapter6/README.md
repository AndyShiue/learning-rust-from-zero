# Closures and Iterators

So far, everything we've passed around has been data. In this chapter, we learn to pass **a piece of a program** as a value.

"Double every number in the list" and "add Mr. to every name in the list" go through the list in exactly the same way. The only difference is what they do to each element. If "what to do" could be passed in as a parameter, we'd only have to write the going-through part once. A small piece of a program that can be passed around like this is called a **closure**, and the part of the standard library that makes the most of closures is **iterators**.

In real Rust programs, they're practically everywhere, and you'll often see long chains like `.iter().filter(...).map(...).collect()`. By the end of this chapter, you'll be able to read one as a sentence.
