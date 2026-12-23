# `break` 回傳值

## 本集目標

用 `break` 把迴圈裡算出來的東西帶出來。

## 正文

> 補充第 1 章。

`if` 可以有值，`loop` 也可以。在 `break` 後面加上一個值就行了：

```rust,editable
fn main() {
    let mut n = 1;

    let answer = loop {
        if n * n > 200 {
            break n; // 停止迴圈，而且整個 loop 的值就是 n
        }
        n += 1;
    };

    println!("第一個平方超過 200 的數字是 {}", answer); // 15
}
```

這樣就不用在外面先準備一個 `let mut answer`。注意 `loop` 的 `}` 後面有分號，因為整段是一個 `let`。

### 只有 `loop` 可以

`while` 和 `for` 不行，因為它們可能在**沒有遇到 `break`** 的情況下正常結束，那時候就沒有值可以給。`loop` 除非 `break`，不然不會結束，所以一定有值。

### 搭配標籤

想從裡面的迴圈直接帶值離開外層的 `loop`，把標籤寫在值的前面：

```rust,editable
fn main() {
    let mut a = 1;
    let pair = 'search: loop {
        for b in 1..=a {
            if a * b == 42 {
                break 'search (a, b);
            }
        }
        a += 1;
    };
    println!("{:?}", pair); // (7, 6)
}
```

### 普通的區塊也能貼標籤

```rust,editable
fn main() {
    let score = 85;

    let grade = 'pick: {
        if score >= 90 {
            break 'pick "優等";
        }
        if score >= 80 {
            break 'pick "甲等";
        }
        "其他"
    };

    println!("{}", grade);
}
```

這不是迴圈，只會跑一次。`break 'pick 值` 會提早離開這個區塊，很像函數的 `return`，只是範圍比較小。這種寫法不常見，看得懂就好。

## 重點整理

- `break 值;` 會結束 `loop`，並讓整個 `loop` 的值變成它。
- `while` 和 `for` 不行，因為可能沒有 `break` 就結束。
- `break '標籤 值` 可以離開外層的 `loop`，也可以離開貼了標籤的區塊。
