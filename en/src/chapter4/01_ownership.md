# Ownership

## Goal of This Episode

Use a keychain analogy to understand why Rust says that each value can have only one owner.

## Main Text

### The Rented Safe

Imagine a shop that rents out safes. When you need to store something, you rent a safe from the shop, and they give you a key, which you put on your **keychain**. When you're done, you have to return the safe to the shop so that others can rent it.

Programs work this way too. While a program runs, it often has to ask the system for a piece of memory to hold some data, such as a string typed in by the user. It has to give the memory back afterwards, or there will be less and less left to use.

And here's the problem: **who gives it back, and when?**

### What If Keys Could Be Copied Freely?

Suppose you have a copy of the key made for a friend, so now two people can open the same safe. Any of these things might happen next:

- Each of you assumes the other will return the safe, so **nobody does**.
- You both return it, so it's **returned twice**. The second time, the safe being returned may be one that somebody else has just rented.
- Your friend returns it without telling you. You go and open it with your key, and what's inside is **someone else's stuff**.

In other languages, all three of these have names. They're common mistakes in real programs, and the consequences are serious.

### Rust's Rule

> At any one time, each value has only **one owner**.
> When the owner goes out of scope, the value is automatically cleaned up.

In other words, **each keychain can be in only one person's hands**, and when the person holding it leaves, the safe is returned automatically.

With this rule, all the problems above disappear. The safe is certain to be returned, because there's exactly one owner, and that owner will leave its scope eventually. It won't be returned twice, because there's no second owner. And nobody can be left holding an expired key.

This is **ownership**. In Chapter 1, Episode 9, we said that a variable disappears when you leave its braces. Now we know that as it disappears, Rust also gives back the memory it was in charge of. You don't have to write any code for that.

### You Can Give the Keychain to Someone Else

There's only one owner, but the owner can change. You hand your whole keychain to a friend, and from then on, returning the safe is up to them. You're left with nothing, so you can't open the safe anymore.

In Rust, this is called a **move**. When Chapter 3, Episode 3 said that "a method that takes `self` uses up the value", what actually happened was that the keychain was handed over.

### Where We Go from Here

This rule is safe, but it also brings some inconvenience:

- What if I really need two copies? → `Clone` and `Copy`
- What if I only want someone to have a look, without handing the whole thing over? → Borrowing

The rest of this chapter answers these two questions.

## Recap

- Memory requested while a program runs must be given back after use, and given back exactly once.
- Each value has only **one owner**, just as a keychain can be in only one person's hands.
- When the owner goes out of scope, Rust cleans up automatically.
- A **move** hands ownership to someone else, and after that, you can't use the value yourself anymore.
