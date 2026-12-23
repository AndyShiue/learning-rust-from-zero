# 泛型 `enum`

## 本集目標

定義可以帶任何型別資料的 `enum`。

## 正文

查詢商品的價格，可能找到，也可能沒有。查詢使用者的名字，也是一樣。「有，或沒有」這個結構不斷出現，只是裡面的東西不同：

```rust,editable
enum Maybe<T> {
    Something(T),
    Nothing,
}

fn price_of(item: &str) -> Maybe<i32> {
    match item {
        "茶" => Maybe::Something(30),
        "咖啡" => Maybe::Something(60),
        _ => Maybe::Nothing,
    }
}

fn main() {
    for item in ["茶", "果汁"] {
        match price_of(item) {
            Maybe::Something(price) => println!("{}：{} 元", item, price),
            Maybe::Nothing => println!("{}：沒有賣", item),
        }
    }
}
```

`Maybe<i32>` 是「也許有一個 `i32`」，`Maybe<String>` 是「也許有一個 `String`」。

也可以有多個參數，例如「不是這個，就是那個」：

```rust,noplayground
enum Either<L, R> {
    Left(L),
    Right(R),
}
#
# fn main() {}
```

這兩個 `enum` 實在太有用了，所以標準庫裡有幾乎一模一樣的東西。過幾集就會遇到。

## 重點整理

- `enum 名字<T> { ... }` 定義泛型 `enum`，變體可以帶 `T` 型別的資料。
- 可以有多個型別參數。
- 適合表達「結構相同，內容不同」的多選一。
