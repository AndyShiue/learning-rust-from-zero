# `LazyLock`

## 本集目標

讓 `static` 可以存放執行時期才能準備的東西。

## 正文

`static` 的初始值必須在編譯時期就能算出來。所以這樣不行：

```rust,compile_fail
use std::collections::HashMap;

static PRICES: HashMap<&str, i32> = HashMap::from([("咖哩飯", 120)]); // 錯誤

fn main() {}
```

`LazyLock` 會等到**第一次使用**的時候才準備，而且只準備一次：

```rust,editable
use std::collections::HashMap;
use std::sync::LazyLock;

static PRICES: LazyLock<HashMap<&str, i32>> = LazyLock::new(|| {
    println!("（準備價目表）");
    HashMap::from([("咖哩飯", 120), ("拉麵", 180)])
});

fn main() {
    println!("程式開始");
    println!("{:?}", PRICES.get("拉麵")); // 這時候才準備
    println!("{:?}", PRICES.get("水餃")); // 直接使用
}
```

它有 `Deref`，所以可以直接當成 `HashMap` 使用。

名稱說明了它的兩個特性：Lazy 是懶，用到才做；Lock 是鎖，好幾條執行緒同時第一次使用時，只有一條會執行，其他的會等它。

### 適合用在哪裡？

- 建立起來比較花時間，但之後不會改變的東西，例如很大的對照表。
- 從環境變數讀取的設定。

如果值不是由閉包產生，而是要在程式中途才放進去，可以用 `OnceLock`，它可以 `set` 一次，之後都只能 `get`。

只在一條執行緒裡使用的話，`std::cell` 有對應的 `LazyCell` 和 `OnceCell`。

## 重點整理

- `LazyLock` 在第一次使用時才執行閉包，而且只執行一次。
- 常用在 `static`，存放編譯時期算不出來的東西。
