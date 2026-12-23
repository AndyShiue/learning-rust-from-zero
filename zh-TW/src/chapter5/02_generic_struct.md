# 泛型 `struct`

## 本集目標

定義可以裝任何型別的 `struct`。

## 正文

型別參數也能放在 `struct` 上：

```rust,editable
#[derive(Debug)]
struct Pair<T> {
    first: T,
    second: T,
}

fn main() {
    let scores = Pair { first: 90, second: 85 };
    let names = Pair { first: "小明", second: "小華" };
    println!("{:?}", scores);
    println!("{:?}", names);
    println!("{}", names.first);
}
```

`scores` 的型別是 `Pair<i32>`，`names` 的型別是 `Pair<&str>`。它們是兩種**不同的型別**，不能互相代替。

`Pair` 本身不是完整的型別，像是一個還有空格要填的模板；`Pair<i32>` 才是。

現在 `Vec<i32>` 的角括號也不神祕了：`Vec<T>` 是標準庫寫好的泛型 `struct`，`T` 是裡面裝的東西。

需要好幾種型別時，一樣用逗號隔開：

```rust,editable
#[derive(Debug)]
struct Labeled<L, V> {
    label: L,
    value: V,
}

fn main() {
    let item = Labeled { label: "溫度", value: 36.5 };
    println!("{:?}", item); // 型別是 Labeled<&str, f64>
}
```

## 重點整理

- `struct 名字<T> { ... }` 定義泛型 `struct`，欄位可以使用 `T`。
- `Pair<i32>` 和 `Pair<&str>` 是不同的型別。
- `Vec<T>` 就是標準庫裡的泛型 `struct`。
