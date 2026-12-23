# 底線變數

## 本集目標

用底線告訴編譯器「這個值我故意不用」。

## 正文

建立了變數卻沒有用到，編譯器會給一個**警告**：

```rust,editable
fn main() {
    let x = 5;
}
```

警告和錯誤不同，程式還是能跑。它只是在提醒你：是不是忘了什麼？大部分時候，這個提醒很有用。

如果是故意的，在名字前面加底線，編譯器就不會再提：

```rust,editable
fn main() {
    let _x = 5;
}
```

`_x` 還是正常的變數，之後想用也可以。

### 只有一個底線

連名字都不想取，就只寫 `_`：

```rust,editable
fn main() {
    for _ in 0..3 {
        println!("很重要所以說三次");
    }
}
```

這個迴圈只是要重複三次，不在乎現在是第幾次。`_` 不是變數，後面不能拿來用。

### 猜數字

把這章和第 1 章的東西合在一起，做一個最多猜五次的遊戲：

```rust,no_run
fn main() {
    const SECRET: i32 = 67;
    let mut success = false;

    println!("猜一個 1 到 100 的數字，你有五次機會：");

    for _ in 0..5 {
        let mut input = String::new();
        std::io::stdin().read_line(&mut input).expect("讀取失敗");
        let guess = input.trim().parse::<i32>().expect("不是數字");

        if guess == SECRET {
            success = true;
            break;
        }

        println!("沒猜中……");
    }

    if success {
        println!("恭喜你猜中了！");
    } else {
        println!("次數用完了。");
    }
}
```

離開迴圈有兩種可能：猜中後 `break`，或五次都用完。迴圈結束後，要怎麼知道是哪一種？靠的就是 `success`。它在迴圈外面建立，一開始是 `false`，只有猜中時才會變成 `true`。這種用來記住「有沒有發生過某件事」的 `bool` 變數很常見。

## 重點整理

- 沒用到的變數會有警告；名字前面加 `_` 可以表示是故意的。
- 單獨的 `_` 代表完全不要這個值，之後也不能使用。
- 只想重複固定次數時，寫 `for _ in 0..次數`。
- 可以用一個 `bool` 變數記住迴圈裡發生過什麼事。
