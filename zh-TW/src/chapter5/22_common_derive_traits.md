# 常見的 `derive` `trait`

## 本集目標

認識更多可以自動產生的能力。

## 正文

已經用過 `Debug`、`Clone`、`Copy`、`PartialEq`。這一集把剩下常見的補齊。

### 比較相等：`PartialEq` 和 `Eq`

`PartialEq` 提供 `==` 和 `!=`。`Eq` 沒有新的方法，只是多一個保證：**任何值都等於自己**。

難道有值不等於自己？真的有。浮點數有一個特殊的值叫 NaN（Not a Number），代表「算不出來」，例如 0.0 除以 0.0：

```rust,editable
fn main() {
    let nan = 0.0 / 0.0;
    println!("{}", nan == nan); // false
    println!("{}", nan != nan); // true
    println!("{}", nan < 1.0);  // false
    println!("{}", nan > 1.0);  // false
}
```

（標準庫也有寫好的 `f64::NAN`。想檢查一個數字是不是 NaN，不能用 `==`，要用 `x.is_nan()`。）

所以 `f64` 只有 `PartialEq`，沒有 `Eq`。

### 比較大小：`PartialOrd` 和 `Ord`

`PartialOrd` 提供 `<`、`>`、`<=`、`>=`。`Ord` 則保證**任何兩個值都能排出先後**，有了它才能放心排序。NaN 不比任何數大，也不比任何數小，所以 `f64` 也沒有 `Ord`。

```rust,editable
#[derive(Debug, PartialEq, Eq, PartialOrd, Ord)]
struct Version {
    major: i32,
    minor: i32,
}

#[derive(Debug, PartialEq, Eq, PartialOrd, Ord)]
enum Level {
    Low,
    Middle,
    High,
}

fn main() {
    let old = Version { major: 1, minor: 9 };
    let new = Version { major: 2, minor: 0 };
    println!("{}", old < new);                // true
    println!("{}", Level::Low < Level::High); // true

    let mut versions = vec![new, old];
    versions.sort();
    println!("{:?}", versions);
}
```

自動產生的規則是：

- `struct`：從第一個欄位開始比，一樣才比下一個。所以**欄位的順序有意義**。
- `enum`：寫在前面的比較小。

`Vec` 的 `sort()` 需要元素有 `Ord`，會由小排到大。

### 它們的關係

```rust,ignore
trait Eq: PartialEq {}
trait PartialOrd: PartialEq { /* ... */ }
trait Ord: Eq + PartialOrd { /* ... */ }
```

上一集的 supertrait 又出現了。要有 `Ord`，其他三個都得有，所以常常四個一起 `derive`。

### 預設值：`Default`

```rust,editable
#[derive(Debug, Default)]
struct Settings {
    volume: i32,
    muted: bool,
    name: String,
}

fn main() {
    let s = Settings::default();
    println!("{:?}", s); // 0、false、空字串

    let louder = Settings { volume: 80, ..Settings::default() };
    println!("{:?}", louder);
}
```

`Default` 提供一個合理的初始值：數字是 0，`bool` 是 `false`，`String` 和 `Vec` 是空的，`Option` 是 `None`。

最後的 `..Settings::default()` 是「其他欄位從這個值拿」，適合欄位很多、只想改一兩個的時候。

### 要加哪些？

`Debug` 幾乎都可以加，除錯時很方便。其他的，**有意義才加**。機器人要怎麼比大小？如果說不出來，就不要加 `Ord`。

## 重點整理

- `PartialEq` 提供 `==`；`Eq` 多保證每個值都等於自己。
- `PartialOrd` 提供 `<`；`Ord` 多保證任兩個值都能排序。
- 浮點數因為有 NaN，沒有 `Eq` 和 `Ord`。
- `derive` 的比較會照欄位、變體的順序。
- `Default` 提供預設值，`..值` 可以補上其他欄位。
