# `mod`

## 本集目標

把相關的程式放在同一個模組裡。

## 正文

```rust,editable
mod temperature {
    pub fn to_fahrenheit(c: f64) -> f64 {
        c * 1.8 + 32.0
    }

    pub fn to_celsius(f: f64) -> f64 {
        (f - 32.0) / 1.8
    }
}

mod length {
    pub fn to_feet(m: f64) -> f64 {
        m * 3.28
    }
}

fn main() {
    println!("{}", temperature::to_fahrenheit(100.0));
    println!("{}", temperature::to_celsius(212.0));
    println!("{}", length::to_feet(10.0));
}
```

`mod` 是 module（模組）的縮寫，用起來像資料夾。裡面的東西要從外面使用時，寫 `模組::名字`。這和一直在用的 `std::fmt::Display` 是同一回事，標準庫也是用 `mod` 整理出來的。

### `pub`

模組裡的東西**預設是私有的**，只有自己人能用。要給外面用，前面加 `pub`（public，公開）。拿掉 `to_fahrenheit` 的 `pub`，`main` 就不能呼叫它了。完整的規則之後會說。

### 模組裡還可以有模組

```rust,editable
mod shop {
    pub mod drinks {
        pub fn tea() -> i32 {
            30
        }
    }

    pub mod food {
        pub fn cake() -> i32 {
            80
        }
    }
}

fn main() {
    println!("{}", shop::drinks::tea() + shop::food::cake());
}
```

每一層都要是 `pub`，外面才走得進去。

模組除了分類，還有一個好處：不同模組裡可以有相同的名字，`drinks::list` 和 `food::list` 不會衝突。

## 重點整理

- `mod 名字 { ... }` 建立模組，用 `模組::名字` 使用裡面的東西。
- 模組裡的東西預設是私有的，加 `pub` 才能從外面使用。
- 模組可以一層包一層。
