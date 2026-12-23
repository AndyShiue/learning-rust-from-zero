# Underscore Variables

## Goal of This Episode

Use an underscore to tell the compiler "I'm not using this value on purpose".

## Main Text

If you create a variable and never use it, the compiler gives you a **warning**:

```rust,editable
fn main() {
    let x = 5;
}
```

A warning isn't an error; the program still runs. It's only checking with you: did you forget something? Most of the time, the reminder is useful.

If you did it on purpose, put an underscore in front of the name, and the compiler won't mention it again:

```rust,editable
fn main() {
    let _x = 5;
}
```

`_x` is still a normal variable, and you can use it later if you want to.

### Just an Underscore

If you don't even want to think of a name, write `_` alone:

```rust,editable
fn main() {
    for _ in 0..3 {
        println!("It's so important that I'm saying it three times");
    }
}
```

This loop only needs to repeat three times and doesn't care which round it's on. `_` isn't a variable, so you can't use it afterwards.

### Guess the Number

Let's combine what we've learned in this chapter and Chapter 1 into a game that allows up to five guesses:

```rust,no_run
fn main() {
    const SECRET: i32 = 67;
    let mut success = false;

    println!("Guess a number from 1 to 100. You have five tries:");

    for _ in 0..5 {
        let mut input = String::new();
        std::io::stdin().read_line(&mut input).expect("Failed to read input");
        let guess = input.trim().parse::<i32>().expect("Not a number");

        if guess == SECRET {
            success = true;
            break;
        }

        println!("Nope...");
    }

    if success {
        println!("You got it, congratulations!");
    } else {
        println!("You've run out of tries.");
    }
}
```

There are two ways to leave the loop: a correct guess followed by `break`, or running out of tries. How do we know which one it was after the loop ends? That's what `success` is for. It's created outside the loop and starts as `false`, and only a correct guess turns it into `true`. A `bool` variable that remembers whether something has happened is a very common sight.

## Recap

- Unused variables cause a warning; put `_` in front of the name to show that it's on purpose.
- `_` on its own means you don't want the value at all, and you can't use it later.
- When you just want to repeat a fixed number of times, write `for _ in 0..times`.
- You can use a `bool` variable to remember what happened inside a loop.
