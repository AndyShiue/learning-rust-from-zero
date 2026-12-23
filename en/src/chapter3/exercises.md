# Chapter 3 Exercises

Every exercise here is optional. The five kinds are explained at the start of the [Chapter 1 exercises](../chapter1/exercises.md).

## 1. Rectangles

Write it · after Episode 5

Define a `Rectangle` with two `i32` fields, `width` and `height`. Give it:

- `new(width, height)`, which creates a rectangle.
- `area`, which works out its area.

<details>
<summary>Hint</summary>

`new` has no `self` and is called with `::`; `area` has `self` and is called with `.`.

</details>

<details>
<summary>Answer</summary>

```rust
struct Rectangle {
    width: i32,
    height: i32,
}

impl Rectangle {
    fn new(width: i32, height: i32) -> Self {
        Self { width, height }
    }

    fn area(self) -> i32 {
        self.width * self.height
    }
}

fn main() {
    let r = Rectangle::new(4, 5);
    println!("{}", r.area());
}
```

The parameters have the same names as the fields, so `new` can use field shorthand.

</details>

## 2. A New Light

Fix it · after Episode 9

Someone added a "blinking yellow" to the traffic light, and now the program doesn't compile. Please fix it.

```rust,editable,compile_fail
enum Light {
    Red,
    Yellow,
    Green,
    BlinkingYellow,
}

fn advice(light: Light) -> i32 {
    // Returns the suggested speed
    match light {
        Light::Red => 0,
        Light::Yellow => 20,
        Light::Green => 50,
    }
}

fn main() {
    println!("{}", advice(Light::Green));
    println!("{}", advice(Light::BlinkingYellow));
}
```

After fixing it, think about this: if the last arm had originally been `_ => 50`, what would have happened?

<details>
<summary>Hint</summary>

A `match` must handle every possibility.

</details>

<details>
<summary>Answer</summary>

Add the missing variant. The speed is up to you, for example:

```rust
enum Light {
    Red,
    Yellow,
    Green,
    BlinkingYellow,
}

fn advice(light: Light) -> i32 {
    match light {
        Light::Red => 0,
        Light::Yellow => 20,
        Light::Green => 50,
        Light::BlinkingYellow => 30,
    }
}

fn main() {
    println!("{}", advice(Light::Green));
    println!("{}", advice(Light::BlinkingYellow));
}
```

If the original had used `_ => 50`, the program would still have compiled, but a blinking yellow light would suggest driving at 50. The compiler wouldn't warn you, and nobody would know until someone noticed. That's what Episode 16 means by "think twice before using it on an `enum`".

</details>

## 3. `struct` or `enum`?

Think about it · after Episode 12

Would you describe each of these four things with a `struct` or an `enum`? What fields or variants would each one have?

1. A movie ticket: the title, the seat number, and the price.
2. The current state of a traffic light.
3. A payment method: cash; credit card, which needs the card number; or mobile payment, which needs the company.
4. An order: its number, the amount, and the payment method.

<details>
<summary>Hint</summary>

Ask yourself whether it has "all of these" or is "only ever one of these". The answer to the third is useful in the fourth.

</details>

<details>
<summary>Answer</summary>

```rust
struct Ticket {
    title: String,
    seat: i32,
    price: i32,
}

enum Light {
    Red,
    Yellow,
    Green,
}

enum Payment {
    Cash,
    Card { number: String },
    MobilePay { company: String },
}

struct Order {
    id: i32,
    amount: i32,
    payment: Payment,
}
#
# fn main() {}
```

(For fields that hold strings, we've used `String` here. Chapter 4, Episode 3 introduces it.)

A movie ticket has all three pieces of data **at the same time**, so it's a `struct`. A light's state and a payment method are **only ever one thing** at a time, so they're `enum`s, and each payment method carries only the data it needs.

The order is the most common combination: a `struct` on the outside, with an `enum` as one of its fields. In real software, most data is built up layer by layer like this.

</details>

## 4. Does Every Combination Make Sense?

Change it · after Episode 13

Someone used a `struct` to record the state of a door:

```rust,editable
struct Door {
    is_open: bool,
    is_locked: bool,
    open_angle: i32, // How many degrees it's open, when open
}

fn describe(door: Door) {
    if door.is_open {
        println!("Open by {} degrees", door.open_angle);
    } else if door.is_locked {
        println!("Locked");
    } else {
        println!("Closed, not locked");
    }
}

fn main() {
    describe(Door { is_open: true, is_locked: false, open_angle: 45 });
    describe(Door { is_open: false, is_locked: true, open_angle: 0 });
}
```

What kinds of **nonsensical** doors can be created this way? Change it to an `enum`, so that those doors can't even be written.

<details>
<summary>Hint</summary>

A door that's both open and locked; a door that's closed yet open by 45 degrees. There are really only three sensible states. Which one of them needs to carry data?

</details>

<details>
<summary>Answer</summary>

```rust
enum Door {
    Open(i32),
    Closed,
    Locked,
}

fn describe(door: Door) {
    match door {
        Door::Open(angle) => println!("Open by {} degrees", angle),
        Door::Closed => println!("Closed, not locked"),
        Door::Locked => println!("Locked"),
    }
}

fn main() {
    describe(Door::Open(45));
    describe(Door::Locked);
}
```

The angle only means something when the door is open, so only `Open` carries it. The original version allowed many contradictory combinations, and every function that used a `Door` had to be careful. Now a contradictory state can't even be written.

When you design types, ask yourself this question often: **can I use this to build a value that makes no sense?**

</details>

## 5. Which One Matches First?

Read it · after Episode 18

```rust,editable
struct Order {
    amount: i32,
    is_member: bool,
}

fn shipping(order: Order) -> i32 {
    match order {
        Order { amount: 1000.., .. } => 0,
        Order { is_member: true, .. } => 30,
        Order { amount: ..100, is_member: false } => 100,
        Order { .. } => 60,
    }
}

fn main() {
    println!("{}", shipping(Order { amount: 50, is_member: false }));
    println!("{}", shipping(Order { amount: 50, is_member: true }));
    println!("{}", shipping(Order { amount: 1500, is_member: false }));
    println!("{}", shipping(Order { amount: 500, is_member: false }));
}
```

What is the shipping fee for each of the four orders?

<details>
<summary>Hint</summary>

Go from top to bottom, one arm at a time. `1000..` is 1000 and above, and `..100` is less than 100.

</details>

<details>
<summary>Answer</summary>

```text
100
30
0
60
```

The first order is under 1000, isn't from a member, and is less than 100, so it's the third arm. The second order already matches the second arm, so it never gets to the third.

In one sentence: "Free shipping from 1000; members pay 30; anyone else pays 100 for orders under 100, and 60 otherwise."

</details>

## 6. Everyone's a Winner

Fix it · after Episode 20

This program compiles (with only a warning), but it prints "You win!" whatever `number` is. Why?

```rust,editable
fn main() {
    let lucky = 7;
    let number = 3;

    match number {
        lucky => println!("You win!"),
        _ => println!("No luck"),
    }
}
```

<details>
<summary>Hint</summary>

What does a lone name mean in a pattern?

</details>

<details>
<summary>Answer</summary>

The `lucky` in the pattern is a **new variable** that matches any value and has nothing to do with the `lucky` outside. The compiler's warning already hinted at it: the second arm can never be reached.

To compare with a variable from outside, use a guard:

```rust
fn main() {
    let lucky = 7;
    let number = 3;

    match number {
        n if n == lucky => println!("You win!"),
        _ => println!("No luck"),
    }
}
```

If the winning number is fixed, you could also change it to `const LUCKY: i32 = 7;`. Writing `LUCKY` in the pattern would then really compare against its value. And if all you want is to know whether two values are equal, `if number == lucky` is of course the simplest.

</details>

## 7. Same at Both Ends?

Write it · after Episode 22

Write a function `same_ends(nums: &[i32]) -> bool` that checks whether the first and last elements are equal. An empty slice, or one with a single element, counts as `true`.

<details>
<summary>Hint</summary>

Use `match` with three cases: `[]`, exactly one element, and two or more. The first two can be combined with `|`.

</details>

<details>
<summary>Answer</summary>

```rust
fn same_ends(nums: &[i32]) -> bool {
    match nums {
        [] | [_] => true,
        [first, .., last] => first == last,
    }
}

fn main() {
    println!("{}", same_ends(&[1, 2, 1])); // true
    println!("{}", same_ends(&[1, 2, 3])); // false
    println!("{}", same_ends(&[]));        // true
}
```

If you wrote this with `nums[0]`, you'd have to remember to check for an empty slice first. Forget, and it panics.

</details>

## 8. The Turnstile

Read it · after Episode 23

A turnstile at a train station is normally locked. After a coin goes in, one person can push through, and then it locks again:

```rust,editable
enum Gate {
    Locked,
    Unlocked,
}

enum Event {
    Coin,
    Push,
}

fn next(gate: Gate, event: Event) -> Gate {
    match (gate, event) {
        (Gate::Locked, Event::Coin) => {
            println!("Please go through");
            Gate::Unlocked
        }
        (Gate::Locked, Event::Push) => {
            println!("Please insert a coin first");
            Gate::Locked
        }
        (Gate::Unlocked, Event::Push) => {
            println!("Welcome");
            Gate::Locked
        }
        (Gate::Unlocked, Event::Coin) => {
            println!("Thank you for your donation");
            Gate::Unlocked
        }
    }
}

fn main() {
    let events = [Event::Push, Event::Coin, Event::Coin, Event::Push, Event::Push];
    let mut gate = Gate::Locked;

    for event in events {
        gate = next(gate, event);
    }
}
```

Which five lines are printed, in order?

<details>
<summary>Hint</summary>

On a piece of paper, keep track of whether it's locked or unlocked, and look up the table for each event.

</details>

<details>
<summary>Answer</summary>

```text
Please insert a coin first
Please go through
Thank you for your donation
Welcome
Please insert a coin first
```

A program like this, where "the current state plus what just happened decides the next state", is called a **state machine**. `match (gate, event)` lays out the two states and two events as a table with four cells, all of which must be filled in, and the compiler checks that none are missing.

State machines are everywhere in real software: login flows, the movements of a game character, network connections. When you get to Chapter 12, you'll find that there's one behind `async` as well.

</details>

## 9. Flattening the Braces

Change it · after Episode 30

The important part of this function is wrapped in two layers of braces. Rewrite it with `let else` and a guard clause so that the important part stays at the outermost level:

```rust,editable
enum Command {
    Stop,
    Walk(i32),
}

fn run(command: Command, battery: i32) {
    if let Command::Walk(steps) = command {
        if steps <= battery {
            println!("Off we go!");
            println!("Walked {} steps, {} units of battery left", steps, battery - steps);
        } else {
            println!("Not enough battery");
        }
    } else {
        println!("Not walking");
    }
}

fn main() {
    run(Command::Walk(30), 80);
    run(Command::Walk(100), 80);
    run(Command::Stop, 80);
}
```

<details>
<summary>Hint</summary>

Handle "not a walk" first, then "not enough battery", and leave with `return` in both cases.

</details>

<details>
<summary>Answer</summary>

```rust
enum Command {
    Stop,
    Walk(i32),
}

fn run(command: Command, battery: i32) {
    let Command::Walk(steps) = command else {
        println!("Not walking");
        return;
    };
    if steps > battery {
        println!("Not enough battery");
        return;
    }

    println!("Off we go!");
    println!("Walked {} steps, {} units of battery left", steps, battery - steps);
}

fn main() {
    run(Command::Walk(30), 80);
    run(Command::Walk(100), 80);
    run(Command::Stop, 80);
}
```

The two versions do exactly the same thing. But in the second one, each reason for saying "no" sits right next to how it's handled, so you don't have to look further down for the matching `else`.

</details>
