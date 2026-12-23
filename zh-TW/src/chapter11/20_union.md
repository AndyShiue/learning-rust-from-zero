# `union`

## 本集目標

認識共用同一塊記憶體的 `union`。

## 正文

`union` 寫起來像 `struct`，但是所有欄位**共用同一塊記憶體**：

```rust,editable
#[repr(C)]
union Number {
    int: u32,
    float: f32,
}

fn main() {
    let n = Number { float: 1.0 };

    // SAFETY: 任何 32 個位元都是合理的 u32
    let bits = unsafe { n.int };
    println!("{:#x}", bits); // 0x3f800000
}
```

放進去的是 `f32`，用 `u32` 拿出來，看到的就是 `1.0` 在記憶體裡真正的樣子。

### 為什麼讀取是 `unsafe`？

`union` 不會記得現在放的是哪一個，由你自己負責。如果有一個欄位是 `bool`，記憶體裡卻是 42，讀出來就是未定義行為。

寫入則是安全的，因為只是蓋過去。

### 和 `enum` 比較

`enum` 也是「好幾種裡面的一種」，但它多存了一個編號，記得現在是哪一種，所以 `match` 是安全的。`union` 就像沒有編號的 `enum`。

平常永遠使用 `enum`。`union` 主要用在和 C 溝通，因為 C 有這種東西。只是想看浮點數的位元，用 `1.0_f32.to_bits()` 就好。

## 重點整理

- `union` 的欄位共用同一塊記憶體，不會記得現在是哪一個。
- 讀取欄位需要 `unsafe`。
- 主要用在 FFI，平常請用 `enum`。
