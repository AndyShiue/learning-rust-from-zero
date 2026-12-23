# `@` 綁定

## 本集目標

一邊檢查範圍，一邊把值留下來。

## 正文

用範圍比對時會遇到一個小麻煩：

```rust,ignore
match age {
    0..=12 => println!("兒童票"), // 那他到底幾歲？
    _ => println!("全票"),
}
```

`0..=12` 只負責檢查，不會取出值；換成變數名字 `n` 可以取出值，但就不檢查了。想兩個都要，用 `@`：

```rust,editable
fn main() {
    let age = 8;

    match age {
        n @ 0..=12 => println!("{} 歲，兒童票", n),
        n @ 65.. => println!("{} 歲，敬老票", n),
        n => println!("{} 歲，全票", n),
    }
}
```

`n @ 0..=12` 讀作「符合 `0..=12` 的話，把它叫做 `n`」。左邊是名字，右邊是要符合的 pattern。

這個例子裡 `match` 的對象本來就叫 `age`，直接用 `age` 也行。真正需要 `@` 的地方，是值**藏在裡面**的時候：

```rust,editable
enum Command {
    SetVolume(i32),
    Mute,
}

fn run(command: Command) {
    match command {
        Command::SetVolume(v @ 0..=100) => println!("音量設為 {}", v),
        Command::SetVolume(v) => println!("{} 超出範圍", v),
        Command::Mute => println!("靜音"),
    }
}

fn main() {
    run(Command::SetVolume(72));
    run(Command::SetVolume(999));
    run(Command::Mute);
}
```

搭配 `|` 時要加括號，寫成 `n @ (1 | 3 | 5)`。不然 `@` 只會管到第一個。

## 重點整理

- `名字 @ pattern`：檢查 pattern，符合就把值取名。
- 適合同時需要「限制範圍」和「知道是多少」的情況。
- 右邊有 `|` 時要用括號包起來。
