# `&&` 和 `||` 的短路行為

## 本集目標

知道 `&&` 和 `||` 的右邊不一定會執行。

## 正文

> 補充第 1 章。

`false && 任何東西` 一定是 `false`，所以左邊是 `false` 的時候，根本不用看右邊。Rust 真的不會看：

```rust,editable
fn check(name: &str, result: bool) -> bool {
    println!("檢查{}", name);
    result
}

fn main() {
    if check("年齡", false) && check("身分", true) {
        println!("通過");
    }

    if check("會員", true) || check("優惠券", true) {
        println!("打折");
    }
}
```

「身分」和「優惠券」都沒有被檢查。這叫做**短路**（short-circuit）：

- `&&`：左邊是 `false`，右邊就不執行。
- `||`：左邊是 `true`，右邊就不執行。

### 用來保護右邊

短路不只是省時間，還可以讓右邊**安全**：

```rust,editable
fn main() {
    let total = 10;
    let people = 0;

    if people != 0 && total / people > 3 {
        println!("每人超過 3 個");
    } else {
        println!("沒有人，或是不夠分");
    }
}
```

除以 0 會 panic。但 `people` 是 0 的時候，左邊就是 `false`，右邊的除法不會執行。所以這種條件的**順序很重要**，負責檢查的要放在前面。反過來說，一定要做的事，不要放在 `&&` 或 `||` 的右邊，因為它可能不會執行。

## 重點整理

- `&&` 左邊是 `false`、`||` 左邊是 `true` 時，右邊不會執行。
- 把檢查放在左邊，可以保護右邊的計算。
