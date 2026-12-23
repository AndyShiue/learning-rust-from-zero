# `match` Guards

## Goal of This Episode

Add an extra condition on top of a pattern.

## Main Text

Patterns are good at checking "what it looks like", but there are questions they can't ask. For example, "is there enough battery to walk this far?" takes a calculation. For that, add `if condition` after the pattern, which is called a **guard**:

```rust,editable
enum Command {
    Wait(i32),
    Walk(i32),
}

fn run(command: Command, battery: i32) {
    match command {
        Command::Walk(steps) if steps > battery => {
            println!("Not enough battery to walk {} steps", steps);
        }
        Command::Walk(steps) => println!("Walk {} steps", steps),
        Command::Wait(seconds) => println!("Wait {} seconds", seconds),
    }
}

fn main() {
    run(Command::Walk(5), 80);
    run(Command::Walk(200), 80);
    run(Command::Wait(3), 80);
}
```

The first arm looks at the pattern first: is it a `Walk`? If so, it takes out `steps` and then checks `steps > battery`. It only runs if **both checks pass**.

If the guard fails, that isn't the end of the `match`; it **keeps looking further down**. So `Walk(5)` is stopped at the first arm and then handled by the second.

### To Compare with a Variable, Use a Guard

```rust,editable
fn main() {
    let target = 50;
    let position = 50;

    match position {
        p if p == target => println!("We're there"),
        p if p < target => println!("{} more steps to go", target - p),
        _ => println!("Walked too far"),
    }
}
```

Why not write `target` directly where the pattern goes? Because a lone name in a pattern means "**create a new variable**". It would match any value and have nothing to do with the outer `target`; it would just happen to share its name. This is very easy to misunderstand. (A `const` is the exception: if you write `MAX_SCORE` in a pattern, it really is compared with that value.)

The same goes for ranges: `0..=target` doesn't compile. Both ends of a range in a pattern must be settled at compile time, such as a number written directly or a `const`. Whenever a value is only known at runtime, put it in a guard.

### Leave One Arm at the End with No Condition

```rust,compile_fail
fn main() {
    let n = 5;
    match n { // Error: the compiler thinks some cases aren't covered
        x if x >= 0 => println!("{} isn't negative", x),
        x if x < 0 => println!("{} is negative", x),
    }
}
```

We can see that these two conditions cover every number, but the compiler doesn't reason about how conditions relate to each other. Just remove the `if` from the last one; anything that gets that far must be negative anyway.

## Recap

- `pattern if condition => ...` runs only if the pattern matches and the condition is true.
- The condition can use the variables just taken out, as well as variables from outside.
- A name in a pattern is a new variable; to compare with an outside variable, use a guard.
- If the condition is false, the arms after it are checked next.
- The compiler doesn't analyze the logic of conditions, so you usually need to leave one arm without a guard.
