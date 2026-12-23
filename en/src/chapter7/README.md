# Cargo, Crates, and the Module System

All our programs so far have been written in a single file. A real project has dozens or hundreds of files, and it uses things written by other people too.

There's no difficult theory in this chapter. What we learn is **organizing**: how to split a program into parts, how to decide which parts are for others to use and which are hidden away, how to use other people's code, and how to share your own.

Deciding "what to make public" sounds like a minor matter, but it's actually a very important part of software architecture. What's public is a promise you make to others; only what's hidden can be changed without worry.
