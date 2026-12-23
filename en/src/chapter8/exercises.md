# Chapter 8 Exercises

Every exercise here is optional. The five kinds are explained at the start of the [Chapter 1 exercises](../chapter1/exercises.md).

This chapter is a toolbox. While doing the exercises, feel free to turn back for the names of methods, or to look things up in the standard library documentation. That's what people do when they write real programs too.

## 1. Rankings

Read it · after Episode 1

```rust,editable
use std::cmp::Reverse;

fn main() {
    let mut players = vec![("Ming", 3, 20), ("Hua", 5, 41), ("Mei", 5, 33), ("An", 3, 20)];

    players.sort_by_key(|(_, wins, minutes)| (Reverse(*wins), *minutes));

    for (rank, (name, _, _)) in players.iter().enumerate() {
        println!("{} {}", rank + 1, name);
    }
}
```

The three fields are the name, the number of wins, and the minutes spent. What gets printed? Describe the ranking rule in one sentence.

<details>
<summary>Hint</summary>

With a tuple as the key, the first items are compared first, and the second ones only if those are equal. If everything is equal, the original order is kept.

</details>

<details>
<summary>Answer</summary>

```text
1 Mei
2 Hua
3 Ming
4 An
```

"More wins come first; with equal wins, less time comes first."

Ming and An are exactly equal, so they stay in their original order.

</details>

## 2. The Most Common Word

Write it · after Episode 2

Find the word that appears most often in this string, and how many times it appears:

```rust,ignore
let text = "red blue red green blue red yellow";
```

<details>
<summary>Hint</summary>

Count with `entry` first. You can go through a `HashMap` with `iter()`, and then find the largest with `max_by_key`.

</details>

<details>
<summary>Answer</summary>

```rust
use std::collections::HashMap;

fn main() {
    let text = "red blue red green blue red yellow";
    let mut counts = HashMap::new();

    for word in text.split_whitespace() {
        *counts.entry(word).or_insert(0) += 1;
    }

    if let Some((word, count)) = counts.iter().max_by_key(|(_, count)| **count) {
        println!("{} appears {} times", word, count); // red appears 3 times
    }
}
```

`max_by_key` returns an `Option`, because the string might be empty.

</details>

## 3. Any Duplicates?

Write it · after Episode 3

Write a function `has_duplicate(nums: &[i32]) -> bool` that checks whether any number appears more than once.

<details>
<summary>Hint</summary>

`insert` on a `HashSet` tells you whether this is the first time something has appeared.

</details>

<details>
<summary>Answer</summary>

```rust
use std::collections::HashSet;

fn has_duplicate(nums: &[i32]) -> bool {
    let mut seen = HashSet::new();
    for n in nums {
        if !seen.insert(n) {
            return true;
        }
    }
    false
}

fn main() {
    println!("{}", has_duplicate(&[3, 1, 4, 1, 5])); // true
    println!("{}", has_duplicate(&[3, 1, 4]));       // false
}
```

You could also collect everything into a `HashSet` and compare the lengths, but that always goes through the whole list. This version stops at the first duplicate.

Comparing each number with every other number in two nested loops would be correct too, of course. But with ten thousand items, that takes about fifty million comparisons, while this version only goes through the list once.

</details>

## 4. Which Collection?

Think about it · after Episode 4

1. The queue of a music player, where a song can be put right at the front.
2. Looking up a student's data by student number.
3. Keeping track of which web addresses have been visited.
4. The temperature of each day, where you need to look up a range such as "March to May".
5. A month of expenses, shown in the order they were entered.

<details>
<summary>Hint</summary>

By position, by key, or just whether it's there? Does the order matter? Do you need to take from both ends?

</details>

<details>
<summary>Answer</summary>

1. `VecDeque`: things are added at both ends and taken from the front.
2. `HashMap`: lookup by key, and the order doesn't matter.
3. `HashSet`: just whether it's there.
4. `BTreeMap`: with the date as the key, `range` can look up a range.
5. `Vec`: just keep them in order.

</details>

## 5. Is the Name Too Long?

Fix it · after Episode 5

This function allows nicknames of at most 5 characters. "Chloé" has exactly 5, and yet it's rejected:

```rust,editable
fn is_valid(nickname: &str) -> bool {
    let nickname = nickname.trim();
    nickname.len() >= 1 && nickname.len() <= 5
}

fn main() {
    println!("{}", is_valid("Chloé"));
    println!("{}", is_valid("   "));
}
```

<details>
<summary>Hint</summary>

What does `len()` count?

</details>

<details>
<summary>Answer</summary>

`len()` counts bytes, and since `é` takes 2, there are 6 of them. Use `chars().count()` instead:

```rust
fn is_valid(nickname: &str) -> bool {
    let count = nickname.trim().chars().count();
    (1..=5).contains(&count)
}

fn main() {
    println!("{}", is_valid("Chloé")); // true
    println!("{}", is_valid("   ")); // false
}
```

If you only tested with plain English letters, you'd never discover this mistake. For programs that process strings, remember to try accented letters, other scripts, and emoji.

(`(1..=5).contains(&count)` asks "is it within this range?" Joining two comparisons works just as well.)

</details>

## 6. A Configuration File

Write it · after Episode 5

The configuration files of many programs look like this:

```ignore
# Display
theme = dark
size = 14

# Sound
volume=80
```

Write a `parse_config(text: &str) -> HashMap<String, String>`. Skip empty lines and lines starting with `#`, remove the spaces on both sides of the equals sign, and skip any line without an equals sign too.

<details>
<summary>Hint</summary>

Go line by line with `lines()`. For each line, `trim` it first, then decide whether to skip it, and finally use `split_once('=')`.

</details>

<details>
<summary>Answer</summary>

```rust
use std::collections::HashMap;

fn parse_config(text: &str) -> HashMap<String, String> {
    let mut config = HashMap::new();

    for line in text.lines() {
        let line = line.trim();
        if line.is_empty() || line.starts_with('#') {
            continue;
        }
        let Some((key, value)) = line.split_once('=') else {
            continue;
        };
        config.insert(key.trim().to_string(), value.trim().to_string());
    }

    config
}

fn main() {
    let text = "# Display\ntheme = dark\nsize = 14\n\n# Sound\nvolume=80\n";
    let config = parse_config(text);
    println!("{:?}", config.get("theme"));  // Some("dark")
    println!("{:?}", config.get("volume")); // Some("80")
    println!("{:?}", config.get("color"));  // None
}
```

What `parse_config` takes is the **contents** of the configuration, not the path of a file. That's why you can try it in the browser, why testing it needs no files, and why it won't have to change if the configuration comes from the network someday.

</details>

## 7. It Doesn't Have to Be a File

Change it · after Episode 9

This function counts how many lines in a file mention a certain word. It's hard to test, because you have to prepare a real file:

```rust,no_run
use std::fs::File;
use std::io::{BufRead, BufReader};

fn count_matches(path: &str, word: &str) -> std::io::Result<usize> {
    let reader = BufReader::new(File::open(path)?);
    let mut count = 0;
    for line in reader.lines() {
        if line?.contains(word) {
            count += 1;
        }
    }
    Ok(count)
}

fn main() -> std::io::Result<()> {
    println!("{}", count_matches("diary.txt", "happy")?);
    Ok(())
}
```

Change it so that it works no matter where the data comes from, and then try it with a string.

<details>
<summary>Hint</summary>

The ability this function really needs is "can be read line by line". `"a string".as_bytes()` has that ability.

</details>

<details>
<summary>Answer</summary>

```rust
use std::io::BufRead;

fn count_matches(input: impl BufRead, word: &str) -> std::io::Result<usize> {
    let mut count = 0;
    for line in input.lines() {
        if line?.contains(word) {
            count += 1;
        }
    }
    Ok(count)
}

fn main() -> std::io::Result<()> {
    let diary = "I was happy today\nIt rained\nSaw a rainbow, so happy\n";
    println!("{}", count_matches(diary.as_bytes(), "happy")?); // 2
    Ok(())
}
```

To read from a file, pass in `BufReader::new(File::open(path)?)`.

The original function did two things: opening a file and counting. Once they're separated, the counting part can be tested on its own and used elsewhere too. It's the same idea as `parse_config` in the previous exercise: **separate "where the data comes from" from "what to do with it"**.

</details>

## 8. Counting a File

Write it · after Episode 9

Make a little tool: `cargo run -- filename` prints how many lines, words (separated by whitespace), and characters a file has. If no file name is given, or the file can't be read, explain why with `eprintln!` and end the program with a failure status.

Run this one on your own computer. You can use `src/main.rs` as the file to test with.

<details>
<summary>Hint</summary>

`env::args().nth(1)` gives you the first argument as an `Option<String>`. After reading the whole file into a `String`, you can add `count()` after `lines()`, `split_whitespace()`, and `chars()`.

</details>

<details>
<summary>Answer</summary>

```rust,no_run
use std::{env, fs, process};

fn main() {
    let Some(path) = env::args().nth(1) else {
        eprintln!("Usage: cargo run -- filename");
        process::exit(1);
    };

    let text = match fs::read_to_string(&path) {
        Ok(text) => text,
        Err(e) => {
            eprintln!("Can't read {}: {}", path, e);
            process::exit(1);
        }
    };

    println!("{} lines", text.lines().count());
    println!("{} words", text.split_whitespace().count());
    println!("{} characters", text.chars().count());
}
```

`process::exit` never comes back, so it can go in the `else` of a `let else`, or in an arm of a `match`, without having to give a value.

This is a lot like the `wc` command on Linux and macOS. You're already able to make tools that are really useful.

</details>
