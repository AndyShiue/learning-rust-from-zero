# 步驟 1：把金額加起來

最小的版本：一直輸入金額，隨時告訴你總共多少。

```rust,noplayground,no_run
use std::io;

fn main() {
    let mut total = 0;

    loop {
        println!("輸入金額，或輸入 q 結束：");
        let mut line = String::new();
        io::stdin().read_line(&mut line).expect("讀取失敗");
        let line = line.trim();

        if line == "q" {
            break;
        }
        let amount: i64 = line.parse().expect("請輸入數字");
        total += amount;
        println!("目前總共 {}", total);
    }
}
```

這個程式能用，而且很短。如果需求只有這樣，停在這裡就是最好的設計。

但是它有一些限制：

- 只記得總和，**不記得每一筆**是什麼。
- 打錯一個字，整個程式就 panic 結束。
- 讀取、計算、輸出全部混在一起。

這些現在都還不是問題。等到我們想要「列出這個月的花費」時，就會變成問題了。

## 這一步的想法

- 先做出能用的東西，再等需求告訴你哪裡需要改。
- 金額用整數，不用浮點數。`0.1 + 0.2` 在浮點數裡不會剛好等於 `0.3`，拿來算錢會很麻煩。
