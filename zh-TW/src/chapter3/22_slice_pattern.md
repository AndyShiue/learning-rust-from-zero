# slice pattern

## 本集目標

依照長度和內容來比對陣列與切片。

## 正文

切片的長度在編譯時期不知道，可能是空的，可能有一個、兩個、很多個。`match` 可以把這些情況分開處理：

```rust,editable
fn describe(nums: &[i32]) {
    match nums {
        [] => println!("空的"),
        [only] => println!("只有一個：{}", only),
        [first, second] => println!("兩個：{} 和 {}", first, second),
        [first, .., last] => println!("很多個，頭 {} 尾 {}", first, last),
    }
}

fn main() {
    describe(&[]);
    describe(&[7]);
    describe(&[1, 2]);
    describe(&[10, 20, 30, 40]);
}
```

中括號裡寫幾個名字，就是要求剛好那麼長。加上 `..` 就變成「至少」：`[first, .., last]` 表示至少有兩個，中間有多少都沒關係。

### 陣列

陣列的長度本來就固定，不用擔心長短，可以直接比對內容：

```rust,editable
fn main() {
    let rgb = [255, 0, 0];

    match rgb {
        [0, 0, 0] => println!("黑色"),
        [255, 0, 0] => println!("正紅色"),
        [r, _, _] => println!("紅色的成分是 {}", r),
    }
}
```

### 和 `nums[0]` 的差別

用 `nums[0]` 拿第一個，遇到空的切片就會 panic。用 pattern 的話，`[first, ..]` 不符合空的切片，你也被迫要處理 `[]` 的情況。就像 `enum` 一樣，**先確認有，才拿得到**。

## 重點整理

- `[a, b]` 比對剛好兩個元素；`[first, ..]` 比對至少一個。
- `[]` 是空的切片。
- 用 pattern 取元素，不會有索引超出範圍的問題。
