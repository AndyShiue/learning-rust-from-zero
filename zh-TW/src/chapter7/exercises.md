# 第 7 章習題

這裡的題目全部選做。五種題型的說明在[第 1 章習題](../chapter1/exercises.md)的開頭。

## 1. 進不去的廚房

修修看 · 讀完第 2 集

```rust,editable,compile_fail
mod restaurant {
    mod kitchen {
        fn cook(dish: &str) -> String {
            format!("熱騰騰的{}", dish)
        }
    }
}

fn main() {
    println!("{}", restaurant::kitchen::cook("炒飯"));
}
```

要加幾個 `pub`？加在哪裡？

<details>
<summary>提示</summary>

從 `main` 出發，每走進一層都要是公開的。`restaurant` 和 `main` 在同一層，它自己需要嗎？

</details>

<details>
<summary>解答</summary>

兩個，加在 `kitchen` 和 `cook` 前面：

```rust
mod restaurant {
    pub mod kitchen {
        pub fn cook(dish: &str) -> String {
            format!("熱騰騰的{}", dish)
        }
    }
}

fn main() {
    println!("{}", restaurant::kitchen::cook("炒飯"));
}
```

`restaurant` 和 `main` 是「自己人」，不需要 `pub`。

</details>

## 2. 檔案要放哪裡？

想想看 · 讀完第 3 集

有一個遊戲專案，`main.rs` 會用到這些模組：

```ignore
player
world
world::map
world::weather
```

需要哪些檔案？每一個 `mod ...;` 要寫在哪個檔案裡？

<details>
<summary>提示</summary>

每個檔案只宣告一次，由上一層負責宣告。

</details>

<details>
<summary>解答</summary>

```ignore
src/
|-- main.rs         mod player; mod world;
|-- player.rs
|-- world.rs        pub mod map; pub mod weather;
+-- world/
    |-- map.rs
    +-- weather.rs
```

`main.rs` 不會提到 `map`，那是 `world` 自己的事。

`map` 和 `weather` 要不要加 `pub`，看 `main.rs` 需不需要直接使用它們。如果只有 `world` 自己會用到，就不要加。

</details>

## 3. 不可能的溫度

改改看 · 讀完第 4 集

絕對溫度不可能小於 0，但這個型別攔不住：

```rust,editable
mod physics {
    pub struct Kelvin {
        pub value: f64,
    }
}

fn main() {
    let t = physics::Kelvin { value: -100.0 }; // 不該存在
    println!("{}", t.value);
}
```

改寫 `physics` 模組，讓外面**沒有辦法**做出小於 0 的 `Kelvin`。

<details>
<summary>提示</summary>

把欄位變成私有，外面就只能透過 `new` 建立。`new` 遇到不合理的數字，可以回傳 `None`。別忘了外面還是需要讀取數字。

</details>

<details>
<summary>解答</summary>

```rust
mod physics {
    pub struct Kelvin {
        value: f64,
    }

    impl Kelvin {
        pub fn new(value: f64) -> Option<Self> {
            if value >= 0.0 {
                Some(Self { value })
            } else {
                None
            }
        }

        pub fn value(&self) -> f64 {
            self.value
        }
    }
}

fn main() {
    if let Some(t) = physics::Kelvin::new(300.0) {
        println!("{}", t.value());
    }
    println!("{}", physics::Kelvin::new(-100.0).is_none()); // true
}
```

現在只要手上有一個 `Kelvin`，就能確定它是合理的，之後所有函數都不必再檢查。這是設計函式庫時很重要的技巧：**在入口檢查一次，裡面就可以放心**。

</details>

## 4. 明明有這個方法

修修看 · 讀完第 5 集

```rust,editable,compile_fail
mod text {
    pub trait Shout {
        fn shout(&self) -> String;
    }

    impl Shout for str {
        fn shout(&self) -> String {
            format!("{}！！！", self)
        }
    }
}

fn main() {
    println!("{}", "吃飯了".shout());
}
```

`trait` 和實作都是公開的，為什麼說找不到 `shout`？

<details>
<summary>提示</summary>

方法屬於 `trait` 的時候，使用之前要先做一件事。

</details>

<details>
<summary>解答</summary>

要先把 `trait` 帶進作用域：

```rust
mod text {
    pub trait Shout {
        fn shout(&self) -> String;
    }

    impl Shout for str {
        fn shout(&self) -> String {
            format!("{}！！！", self)
        }
    }
}

use text::Shout;

fn main() {
    println!("{}", "吃飯了".shout());
}
```

</details>

## 5. 用測試抓錯誤

寫寫看 · 讀完第 6 集

閏年的規則是：能被 4 整除的是閏年，但能被 100 整除的不是，不過能被 400 整除的又是。

這個函數漏掉了一部分。先**不要修它**，寫幾個測試，讓測試把錯誤找出來：

```rust,noplayground
pub fn is_leap_year(year: u32) -> bool {
    year % 4 == 0 && year % 100 != 0
}
#
# fn main() {}
```

<details>
<summary>提示</summary>

規則有幾種情況，就至少要有幾個測試。挑 2023、2024、1900、2000 這四年。

</details>

<details>
<summary>解答</summary>

```rust,noplayground
pub fn is_leap_year(year: u32) -> bool {
    year % 4 == 0 && year % 100 != 0 || year % 400 == 0
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn ordinary_year() {
        assert!(!is_leap_year(2023));
    }

    #[test]
    fn divisible_by_4() {
        assert!(is_leap_year(2024));
    }

    #[test]
    fn divisible_by_100() {
        assert!(!is_leap_year(1900));
    }

    #[test]
    fn divisible_by_400() {
        assert!(is_leap_year(2000));
    }
}
#
# fn main() {}
```

用原本的函數執行時，只有 `divisible_by_400` 會失敗，它的名字直接告訴你哪一條規則漏掉了。修好之後，這些測試還會繼續保護這個函數。

如果只測試 2023 和 2024，錯誤就會一直躲著。

</details>

## 6. 可以實作嗎？

想想看 · 讀完第 8 集

在你自己的 `crate` 裡，`Robot` 和 `Greet` 是你定義的。下面哪幾個可以寫？

```rust,ignore
impl Display for Robot { ... }
impl Greet for String { ... }
impl Display for Vec<Robot> { ... }
impl Greet for Vec<i32> { ... }
impl String { fn shout(&self) { ... } }
```

<details>
<summary>提示</summary>

`trait` 和型別，至少一個要是自己的。`Vec<Robot>` 算是你的型別嗎？

</details>

<details>
<summary>解答</summary>

第一、第二、第四個可以。

- `Display for Robot`：型別是你的。
- `Greet for String`、`Greet for Vec<i32>`：`trait` 是你的。

第三個不行。裡面裝的雖然是 `Robot`，但 `Vec` 還是標準庫的，`Display` 也是標準庫的。可以用 newtype 包起來：`struct Team(Vec<Robot>);`。

第五個也不行，不透過 `trait` 的方法，只能加在自己的型別上。改成定義一個 `trait`，再替 `String` 實作。

</details>

## 7. 版本號要改哪一個？

想想看 · 讀完第 10 集

你的函式庫現在是 `2.3.1`。做了以下的修改之後，下一版各應該是多少？

1. 修正了一個算錯稅金的 bug。
2. 新增一個函數 `total_with_tip`。
3. 把 `total(prices: &[i32])` 改成 `total(prices: &[i64])`。
4. 替公開的 `enum Currency` 加上一個變體 `Euro`。
5. 改寫了一個私有的函數，讓它變快。

<details>
<summary>提示</summary>

問自己：別人的程式不改一個字，還能編譯、還能得到預期的結果嗎？

</details>

<details>
<summary>解答</summary>

1. `2.3.2`：修正錯誤，用法沒變。
2. `2.4.0`：新增功能，舊的用法還能用。
3. `3.0.0`：別人傳進來的 `&[i32]` 會不能編譯。
4. `3.0.0`：別人的 `match` 會漏掉一種情況。
5. `2.3.2`：外面看不到私有的函數，只感覺到變快了。

第 4 個最容易被忽略。如果早就知道以後會增加變體，可以在 `enum` 上加 `#[non_exhaustive]`，要求別人的 `match` 一定要準備 `_`。

</details>
