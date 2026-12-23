# Putting It Together

## Goal of This Episode

Combine what we've learned: read a score and work out the grade.

## Main Text

There's no new syntax in this episode. Before looking at the explanation, read the program from top to bottom and try to say what it does:

```rust,no_run
fn main() {
    println!("Please enter your score:");

    let mut input = String::new();
    std::io::stdin().read_line(&mut input).expect("Failed to read input");
    let score = input.trim().parse::<i32>().expect("Not a number");

    if score < 0 || score > 100 {
        println!("That score isn't valid");
    } else {
        let grade = if score >= 90 {
            'A'
        } else if score >= 80 {
            'B'
        } else if score >= 70 {
            'C'
        } else {
            'F'
        };
        println!("Your grade is {}", grade);
    }
}
```

### How to Read a Program

When you meet a longer program, you don't have to grind through it line by line. Look at what the **big blocks** do first, then at the details:

1. **Get the input**: print a prompt, read a line, convert it to a number. This is the fixed recipe from the last two episodes, so once you recognize it, you can skip the whole block.
2. **Turn away impossible scores**: if it's below 0 or above 100, print "That score isn't valid".
3. **Work out the grade**: by the time we reach the `else`, the score is guaranteed to be between 0 and 100. The `if` inside is an expression that picks a `char` and hands it to `grade`.
4. **Print the result**.

Try running 85 through it in your head, then 101. Which lines run, and which are skipped?

Most programs have this shape: get some data, check it, process it, and output the result.

### If You Want to Try It Yourself

- Add a D grade (60 to 69).
- Print an extra line, "Amazing!", for scores of 90 and above.

## Recap

- When reading a longer program, split it into a few big blocks before looking at the details.
- A common shape: get the data, check it, process it, output the result.
- You can put an `if` inside another `if`.
