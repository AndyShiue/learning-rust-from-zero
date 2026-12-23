# `pub use`

## 本集目標

讓外面看到的樣子，和內部的安排不同。

## 正文

你把函式庫整理得很仔細，分了好幾層模組。但對使用的人來說，得寫這麼長的路徑：

```rust,ignore
use my_shop::drinks::hot::tea::GreenTea;
```

他只想要 `GreenTea`，並不在乎你怎麼分類。`pub use` 可以在外層開一扇門：

```rust,editable
mod shop {
    mod drinks {
        pub mod hot {
            pub struct GreenTea;

            impl GreenTea {
                pub fn price(&self) -> i32 {
                    30
                }
            }
        }
    }

    pub use drinks::hot::GreenTea; // 在這一層重新公開
}

use shop::GreenTea;

fn main() {
    println!("{}", GreenTea.price());
}
```

這叫做**重新匯出**（re-export）。注意 `drinks` 沒有 `pub`，外面根本看不到它的存在。

好處是內部的安排變成了祕密。哪天想把 `GreenTea` 搬到別的模組，只要改那一行 `pub use`，使用的人完全不受影響。

### 也能重新匯出別人的 `crate`

在 `lib.rs` 裡寫 `pub use rand;`，別人就能用 `my_crate::rand`，不必自己另外加入。當你的函數參數用到別人的型別時，這樣做很體貼，也能確保大家用的是同一個版本。

### 讀文件時會遇到

標準庫就大量使用這個技巧。有很多你寫成 `std::某某` 的東西，其實定義在別的地方。所以在文件或原始碼裡，看到同一個型別有兩個路徑，不用覺得奇怪。

只能重新匯出本來就看得到、而且夠公開的東西，不能用 `pub use` 把別人的私有內容偷渡出去。

## 重點整理

- `pub use 路徑;` 把東西在目前這一層重新公開。
- 可以讓使用者寫短的路徑，同時隱藏內部的結構。
- 也能重新匯出其他 `crate` 的東西。
