# 生命週期省略規則

## 本集目標

了解為什麼大部分的函數不用寫 `'a`。

## 正文

明明寫過這樣的函數，卻沒有標生命週期：

```rust,editable
fn first_three(s: &str) -> &str {
    &s[0..3]
}

fn main() {
    println!("{}", first_three("Rust 語言")); // Rus
}
```

因為答案太明顯了：只有一個參考進來，出去的參考當然是從它來的。Rust 把這類明顯的情況整理成規則，自動補上，這叫**生命週期省略**（elision）。

### 三條規則

1. **每個進來的參考，各有各的生命週期。**

   `fn f(a: &str, b: &str)` 就是 `fn f<'a, 'b>(a: &'a str, b: &'b str)`。

2. **進來的只有一個，出去的就跟它一樣。**

   `fn f(s: &str) -> &str` 就是 `fn f<'a>(s: &'a str) -> &'a str`。

3. **有 `&self` 或 `&mut self` 時，出去的跟 `self` 一樣。**

   方法回傳的參考，通常是自己的一部分。

```rust,editable
struct Robot {
    name: String,
}

impl Robot {
    // 規則 3：回傳的 &str 和 self 的生命週期相同
    fn name_or(&self, _default: &str) -> &str {
        &self.name
    }
}

fn main() {
    let robot = Robot { name: String::from("小鐵") };
    println!("{}", robot.name_or("無名"));
}
```

照規則補完還是不知道答案時，才需要自己寫。上一集的 `longer` 有兩個進來的參考，又不是方法，三條規則都幫不上忙。

### 這不是在猜

編譯器只是機械地套用規則，不會去看函數內容。如果規則補上的不是你要的意思，例如方法回傳的參考其實來自另一個參數，就要自己標註。

讀程式時看到沒有標生命週期的簽名，可以用這三條規則，反推出參考之間的關係。

## 重點整理

- 沒寫的生命週期，會依照三條規則自動補上。
- 只有一個進來的參考，或者有 `&self` 時，通常不用寫。
- 規則推不出來時，才需要自己標註。
