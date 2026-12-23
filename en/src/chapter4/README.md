# Ownership and Borrowing

This chapter is about the thing that sets Rust apart from other languages the most, and the main reason people find Rust difficult.

The problem it solves is actually quite concrete. While a program runs, it asks the computer for memory, and **that memory must be given back when it's no longer needed**. If you forget to give it back, there's less and less memory left. If you give it back twice, or keep using it after giving it back, the program goes wrong, and it can even become a security hole. Many languages leave this to the programmer's care, or have something clean up regularly in the background.

Rust chose a third way: it lays down a set of rules and has the compiler check them before the program ever runs. Those rules are **ownership** and **borrowing**. At first, you may feel that the compiler is picking on you at every turn, but the code it stops is code that really would cause trouble.
