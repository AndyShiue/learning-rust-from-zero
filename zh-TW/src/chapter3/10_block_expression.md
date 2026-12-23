# block 表達式

## 本集目標

知道一對大括號本身就會產生一個值。

## 正文

```rust,editable
fn main() {
    let area = {
        let width = 5;
        let height = 3;
        width * height
    };
    println!("{}", area); // 15
}
```

一對大括號叫做一個 **block**。它會依序執行裡面的程式碼，最後那個沒有分號的 `width * height` 就是整個 block 的值。`width` 和 `height` 離開大括號就消失，不會干擾外面。

這個規則其實早就在用了。函數的大括號、`if` 的大括號都是 block，所以「最後一行不加分號就是值」在哪裡都成立。它不是好幾個規則，而是同一個。

### 用在 `match` 的分支裡

分支要做好幾件事時，就放一個 block：

```rust,editable
enum Season {
    Spring,
    Summer,
    Autumn,
    Winter,
}

fn main() {
    let season = Season::Summer;

    let temperature = match season {
        Season::Spring => 22,
        Season::Summer => {
            println!("記得多喝水");
            35
        }
        Season::Autumn => 18,
        Season::Winter => 8,
    };

    println!("大約 {} 度", temperature);
}
```

`Summer` 的分支先印出提醒，再產生 35。

分支結尾是大括號時，後面的逗號可以省略；只有一行的分支，逗號就不能省（除非是最後一個）。

## 重點整理

- 一對大括號是一個 block，最後沒有分號的東西就是它的值。
- 函數、`if`、`match` 分支的大括號都遵守同一個規則。
- 分支要做很多事時用 `=> { ... }`，後面可以不加逗號。
