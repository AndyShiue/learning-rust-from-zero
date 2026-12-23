# 第 8 章習題

這裡的題目全部選做。五種題型的說明在[第 1 章習題](../chapter1/exercises.md)的開頭。

這一章是工具箱，做題目的時候當然可以翻回去看方法的名字，或查標準庫的文件。真的在寫程式的人也是這樣。

## 1. 排名

讀讀看 · 讀完第 1 集

```rust,editable
use std::cmp::Reverse;

fn main() {
    let mut players = vec![("小明", 3, 20), ("小華", 5, 41), ("小美", 5, 33), ("小安", 3, 20)];

    players.sort_by_key(|(_, wins, minutes)| (Reverse(*wins), *minutes));

    for (rank, (name, _, _)) in players.iter().enumerate() {
        println!("{} {}", rank + 1, name);
    }
}
```

三個欄位是名字、贏的場數、花的分鐘數。會印出什麼？用一句話說出排名的規則。

<details>
<summary>提示</summary>

tuple 當 key 時，先比第一個，一樣才比第二個。全部一樣的，會保持原本的順序。

</details>

<details>
<summary>解答</summary>

```text
1 小美
2 小華
3 小明
4 小安
```

「贏得多的在前面；一樣多的話，花的時間少的在前面。」

小明和小安完全一樣，所以照原本的先後。

</details>

## 2. 最常出現的字

寫寫看 · 讀完第 2 集

找出這個字串裡出現最多次的詞，還有它出現了幾次：

```rust,ignore
let text = "紅 藍 紅 綠 藍 紅 黃";
```

<details>
<summary>提示</summary>

先用 `entry` 計數。`HashMap` 可以用 `iter()` 走訪，再用 `max_by_key` 找最大的。

</details>

<details>
<summary>解答</summary>

```rust
use std::collections::HashMap;

fn main() {
    let text = "紅 藍 紅 綠 藍 紅 黃";
    let mut counts = HashMap::new();

    for word in text.split_whitespace() {
        *counts.entry(word).or_insert(0) += 1;
    }

    if let Some((word, count)) = counts.iter().max_by_key(|(_, count)| **count) {
        println!("{} 出現了 {} 次", word, count); // 紅 出現了 3 次
    }
}
```

`max_by_key` 回傳 `Option`，因為字串可能是空的。

</details>

## 3. 有沒有重複？

寫寫看 · 讀完第 3 集

寫一個函數 `has_duplicate(nums: &[i32]) -> bool`，判斷有沒有任何數字出現兩次以上。

<details>
<summary>提示</summary>

`HashSet` 的 `insert` 會告訴你這個東西是不是第一次出現。

</details>

<details>
<summary>解答</summary>

```rust
use std::collections::HashSet;

fn has_duplicate(nums: &[i32]) -> bool {
    let mut seen = HashSet::new();
    for n in nums {
        if !seen.insert(n) {
            return true;
        }
    }
    false
}

fn main() {
    println!("{}", has_duplicate(&[3, 1, 4, 1, 5])); // true
    println!("{}", has_duplicate(&[3, 1, 4]));       // false
}
```

也可以把全部收進 `HashSet`，再比較長度，只是那樣一定會走完整個清單。這個版本一遇到重複就停了。

用兩層迴圈，把每個數字和其他的都比一次，當然也對。但資料有一萬筆時，大約要比五千萬次，而這個版本只要走一趟。

</details>

## 4. 選哪一種集合？

想想看 · 讀完第 4 集

1. 音樂播放器的待播清單，可以插播到最前面。
2. 用學號查學生的資料。
3. 記錄哪些網址已經看過了。
4. 每天的氣溫，會需要查「三月到五月」這一段。
5. 一個月的支出，依照輸入的順序顯示。

<details>
<summary>提示</summary>

要用位置、用 key，還是只問有沒有？在乎順序嗎？要從兩端拿嗎？

</details>

<details>
<summary>解答</summary>

1. `VecDeque`：兩端都會加入，從前面拿走。
2. `HashMap`：用 key 查，不在乎順序。
3. `HashSet`：只問有沒有。
4. `BTreeMap`：用日期當 key，`range` 可以查一段範圍。
5. `Vec`：照順序存就好。

</details>

## 5. 名字太長了？

修修看 · 讀完第 5 集

這個函數規定暱稱最多 5 個字，但「小明同學」明明只有 4 個字，卻被拒絕了：

```rust,editable
fn is_valid(nickname: &str) -> bool {
    let nickname = nickname.trim();
    nickname.len() >= 1 && nickname.len() <= 5
}

fn main() {
    println!("{}", is_valid("小明同學"));
    println!("{}", is_valid("   "));
}
```

<details>
<summary>提示</summary>

`len()` 算的是什麼？

</details>

<details>
<summary>解答</summary>

`len()` 算的是 bytes，四個中文字有 12 個。要用 `chars().count()`：

```rust
fn is_valid(nickname: &str) -> bool {
    let count = nickname.trim().chars().count();
    (1..=5).contains(&count)
}

fn main() {
    println!("{}", is_valid("小明同學")); // true
    println!("{}", is_valid("   ")); // false
}
```

如果只用英文測試，這個錯誤永遠不會被發現。處理字串的程式，記得用中文和表情符號試試看。

（`(1..=5).contains(&count)` 是「在這個範圍裡嗎」，用兩個比較接起來也可以。）

</details>

## 6. 設定檔

寫寫看 · 讀完第 5 集

很多程式的設定檔長這樣：

```ignore
# 顯示
theme = dark
size = 14

# 聲音
volume=80
```

寫一個 `parse_config(text: &str) -> HashMap<String, String>`。空行和 `#` 開頭的行要跳過，等號兩邊的空白要去掉，沒有等號的行也跳過。

<details>
<summary>提示</summary>

用 `lines()` 一行一行處理。每一行先 `trim`，再判斷要不要跳過，最後用 `split_once('=')`。

</details>

<details>
<summary>解答</summary>

```rust
use std::collections::HashMap;

fn parse_config(text: &str) -> HashMap<String, String> {
    let mut config = HashMap::new();

    for line in text.lines() {
        let line = line.trim();
        if line.is_empty() || line.starts_with('#') {
            continue;
        }
        let Some((key, value)) = line.split_once('=') else {
            continue;
        };
        config.insert(key.trim().to_string(), value.trim().to_string());
    }

    config
}

fn main() {
    let text = "# 顯示\ntheme = dark\nsize = 14\n\n# 聲音\nvolume=80\n";
    let config = parse_config(text);
    println!("{:?}", config.get("theme"));  // Some("dark")
    println!("{:?}", config.get("volume")); // Some("80")
    println!("{:?}", config.get("color"));  // None
}
```

`parse_config` 收的是設定的**內容**，而不是檔案的路徑。所以在瀏覽器裡也能試，測試時不用準備檔案，將來要從網路取得設定，也不用改它。

</details>

## 7. 不一定要是檔案

改改看 · 讀完第 9 集

這個函數計算檔案裡有幾行提到某個詞。它很難測試，因為一定要準備一個真的檔案：

```rust,no_run
use std::fs::File;
use std::io::{BufRead, BufReader};

fn count_matches(path: &str, word: &str) -> std::io::Result<usize> {
    let reader = BufReader::new(File::open(path)?);
    let mut count = 0;
    for line in reader.lines() {
        if line?.contains(word) {
            count += 1;
        }
    }
    Ok(count)
}

fn main() -> std::io::Result<()> {
    println!("{}", count_matches("diary.txt", "開心")?);
    Ok(())
}
```

把它改成不管資料從哪裡來都能用，再用一個字串試試看。

<details>
<summary>提示</summary>

函數真正需要的能力是「可以一行一行讀」。`"字串".as_bytes()` 有這個能力。

</details>

<details>
<summary>解答</summary>

```rust
use std::io::BufRead;

fn count_matches(input: impl BufRead, word: &str) -> std::io::Result<usize> {
    let mut count = 0;
    for line in input.lines() {
        if line?.contains(word) {
            count += 1;
        }
    }
    Ok(count)
}

fn main() -> std::io::Result<()> {
    let diary = "今天很開心\n下雨了\n看到彩虹，好開心\n";
    println!("{}", count_matches(diary.as_bytes(), "開心")?); // 2
    Ok(())
}
```

要讀檔案時，就傳 `BufReader::new(File::open(path)?)` 進去。

原本的函數做了兩件事：打開檔案，還有計算。拆開之後，計算的部分可以單獨測試，也能用在別的地方。這和上一題的 `parse_config` 是同一個想法：**把「資料從哪裡來」和「拿資料做什麼」分開**。

</details>

## 8. 數一數檔案

寫寫看 · 讀完第 9 集

做一個小工具：`cargo run -- 檔名`，印出檔案有幾行、幾個詞（用空白分開）、幾個字元。沒有給檔名，或檔案讀不到的時候，用 `eprintln!` 說明原因，並讓程式以失敗的狀態結束。

這一題請在自己的電腦上執行，可以拿 `src/main.rs` 當作測試的檔案。

<details>
<summary>提示</summary>

`env::args().nth(1)` 會給你第一個參數，是 `Option<String>`。把整個檔案讀成 `String` 之後，`lines()`、`split_whitespace()`、`chars()` 都可以接 `count()`。

</details>

<details>
<summary>解答</summary>

```rust,no_run
use std::{env, fs, process};

fn main() {
    let Some(path) = env::args().nth(1) else {
        eprintln!("用法：cargo run -- 檔名");
        process::exit(1);
    };

    let text = match fs::read_to_string(&path) {
        Ok(text) => text,
        Err(e) => {
            eprintln!("讀不到 {}：{}", path, e);
            process::exit(1);
        }
    };

    println!("{} 行", text.lines().count());
    println!("{} 個詞", text.split_whitespace().count());
    println!("{} 個字元", text.chars().count());
}
```

`process::exit` 不會回來，所以可以放在 `let else` 的 `else` 裡，也可以放在 `match` 的分支裡，不用再給值。

這和 Linux、macOS 上的 `wc` 指令很像。你已經有能力做出真正有用的工具了。

</details>
