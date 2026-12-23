# `struct` (Named Fields)

## Goal of This Episode

Put related data together into a type of your own, and give each part a name.

## Main Text

A robot has an x coordinate, a y coordinate, and a battery level. We could store them in a tuple:

```rust,editable
fn main() {
    let robot = (3, 7, 80);
    println!("Battery: {}", robot.2);
}
```

But when you come back to this after a while, will you remember that `.2` is the battery level? And if you write `.1` by accident, the compiler won't notice.

### Defining a `struct`

```rust,editable
struct Robot {
    x: i32,
    y: i32,
    battery: i32,
}

fn main() {
    let robot = Robot { x: 3, y: 7, battery: 80 };
    println!("Position: ({}, {})", robot.x, robot.y);
    println!("Battery: {}", robot.battery);
}
```

There are two separate things here:

- `struct Robot { ... }` at the top **defines a type**. It's like a blank form that says which pieces of data a robot has and what type each one is. These pieces of data are called **fields**.
- `Robot { x: 3, ... }` in `main` **creates a value**, which means filling in the form.

You can create many values of the same type, just as you can print many copies of the same form. To take out a field, use `.field_name`.

### `Robot` Is a Type Like Any Other

It has the same standing as `i32`, so it can be used for parameters and return values:

```rust,editable
struct Robot {
    x: i32,
    y: i32,
    battery: i32,
}

fn print_robot(robot: Robot) {
    println!("({}, {}), battery {}", robot.x, robot.y, robot.battery);
}

fn main() {
    let mut robot = Robot { x: 0, y: 0, battery: 100 };
    robot.x = 5;
    robot.battery -= 10;
    print_robot(robot);
}
```

To change a field, the variable must be `let mut`.

### Small Details

- By convention, type names use **CamelCase**: each word starts with a capital letter and there are no underscores, as in `CleaningRobot`.
- Definitions usually go outside `main`, and their order doesn't matter.
- The comma after the last field is optional. People usually include it, because it makes adding fields later more convenient. When array values or function parameters are spread over many lines, you can put an extra comma after the last one there too.

## Recap

- `struct Name { field: Type, ... }` defines a new type.
- `Name { field: value, ... }` creates a value, and `.field` takes data out.
- A type you define yourself is like a built-in type and can be used for parameters and return values.
- Fields have names, so they're easier to read than a tuple's `.0` and `.1`, and harder to mix up.
