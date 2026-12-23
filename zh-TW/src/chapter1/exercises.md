# 第 1 章習題

這裡的題目全部**選做**，跳過也不會影響後面的閱讀。每一題都標了讀完哪一集就能做，可以每讀幾集就回來挑一題，也可以整章讀完再做。

題目有五種：

- **讀讀看**：先在心裡猜程式會印出什麼，再按執行對答案。
- **修修看**：程式故意寫錯了，找出原因，改到對為止。
- **改改看**：在寫好的程式上動手調整。
- **寫寫看**：自己寫一小段程式。
- **想想看**：不用寫程式，把道理想清楚就好。

卡住了先看提示，再看解答。解答只是其中一種寫法，你的寫法不同也沒關係，只要說得出為什麼這樣寫。

## 1. 分蘋果

讀讀看 · 讀完第 6 集

17 顆蘋果分給 5 個小孩。三行各會印出什麼？

```rust,editable
fn main() {
    let apples = 17;
    let children = 5;

    println!("{}", apples / children);
    println!("{}", apples % children);
    println!("{}", apples - apples / children * children);
}
```

<details>
<summary>提示</summary>

第三行先算乘除，再算減法。而且 `apples / children` 是整數除法。

</details>

<details>
<summary>解答</summary>

```text
3
2
2
```

每人分到 3 顆，剩下 2 顆。第三行是 `17 - 3 * 5`：從全部的蘋果裡扣掉已經分出去的，剩下的自然也是 2。`%` 做的就是這件事，只是不用自己寫這麼長。

</details>

## 2. 找不到的訊息

修修看 · 讀完第 10 集

這段程式不能編譯。為什麼？怎麼改？

```rust,editable,compile_fail
fn main() {
    let temperature = 32;

    if temperature > 30 {
        let message = "好熱";
    } else {
        let message = "還好";
    }

    println!("{}", message);
}
```

<details>
<summary>提示</summary>

`message` 是在哪一對大括號裡建立的？第 3 集說過，變數可以先取名字，之後再給值。

</details>

<details>
<summary>解答</summary>

兩個 `message` 都建立在大括號裡，離開就消失了，外面的 `println!` 找不到它們。把 `let` 移到外面，大括號裡只負責給值：

```rust
fn main() {
    let temperature = 32;
    let message;

    if temperature > 30 {
        message = "好熱";
    } else {
        message = "還好";
    }

    println!("{}", message);
}
```

不管走哪一邊，`message` 都剛好被給過一次值，所以編譯器放心讓你用。讀到第 19 集之後，還可以寫得更短。

</details>

## 3. 博物館門票

讀讀看 · 讀完第 12 集

```rust,editable
fn main() {
    let age = 70;
    let is_member = true;
    let is_weekend = false;

    if age < 6 || age >= 65 {
        println!("免費");
    } else if is_member && !is_weekend {
        println!("半價");
    } else {
        println!("全票");
    }
}
```

這段程式會印出什麼？另外，下面兩個人各會看到什麼？

- 30 歲，是會員，週六來。
- 30 歲，是會員，週三來。

<details>
<summary>提示</summary>

由上往下，第一個成立的分支才會執行。70 歲的這位雖然也符合第二個條件，但輪得到嗎？

</details>

<details>
<summary>解答</summary>

```text
免費
```

`age >= 65` 成立，第一個分支就執行了，後面的條件連看都不會看。

30 歲的會員，週六來是「全票」：`!is_weekend` 是 `false`，所以第二個條件不成立。週三來則是「半價」。

讀這種程式時，可以把它翻成一句話：「小孩和長輩免費；其他人如果是會員，平日半價；剩下的都是全票。」翻得出來，就是讀懂了。

</details>

## 4. 神祕的三行

讀讀看 · 讀完第 14 集

```rust,editable
fn main() {
    let mut a = 3;
    let mut b = 8;

    a += b;
    b = a - b;
    a -= b;

    println!("{} {}", a, b);
}
```

最後會印出什麼？這三行合起來做了什麼事？

<details>
<summary>提示</summary>

拿一張紙，寫下每一行執行之後 `a` 和 `b` 各是多少。

</details>

<details>
<summary>解答</summary>

```text
8 3
```

| 執行完 | `a` | `b` |
|---|---|---|
| 一開始 | 3 | 8 |
| `a += b;` | 11 | 8 |
| `b = a - b;` | 11 | 3 |
| `a -= b;` | 8 | 3 |

兩個變數的值對調了。這是個有名的小把戲，平常並不需要這樣寫，但很適合練習「一行一行追蹤變數」。

</details>

## 5. 平均是多少？

修修看 · 讀完第 16 集

小明想算兩次考試的平均，總分是 175。程式不能編譯，而且就算能編譯，也會有另一個問題。你看得出來嗎？

```rust,editable,compile_fail
fn main() {
    let total = 175;
    let average: f64 = total / 2;
    println!("平均是 {}", average);
}
```

<details>
<summary>提示</summary>

`175 / 2` 的結果是什麼型別？值又是多少？

</details>

<details>
<summary>解答</summary>

`175` 和 `2` 都是整數，算出來也是整數，不能放進 `f64`。而且整數除法會捨去小數，得到的是 87，不是 87.5。讓參與計算的數字從一開始就是浮點數，兩個問題就一起解決了：

```rust
fn main() {
    let total = 175.0;
    let average: f64 = total / 2.0;
    println!("平均是 {}", average);
}
```

</details>

## 6. 收成一個 `println!`

改改看 · 讀完第 19 集

三個分支印的東西幾乎一樣，只差最後的招呼語。改寫這段程式，讓 `println!` 只出現一次：

```rust,editable
fn main() {
    let hour = 15;

    if hour < 12 {
        println!("現在是 {} 點，早安！", hour);
    } else if hour < 18 {
        println!("現在是 {} 點，午安！", hour);
    } else {
        println!("現在是 {} 點，晚安！", hour);
    }
}
```

<details>
<summary>提示</summary>

會變的只有「早安」、「午安」、「晚安」。先用 `if` 表達式挑出其中一個，存進變數。

</details>

<details>
<summary>解答</summary>

```rust
fn main() {
    let hour = 15;

    let greeting = if hour < 12 {
        "早安"
    } else if hour < 18 {
        "午安"
    } else {
        "晚安"
    };

    println!("現在是 {} 點，{}！", hour, greeting);
}
```

現在程式分成兩步：先**決定**要說什麼，再**印出來**。哪天想把「點」改成「時」，只要改一個地方。把「決定」和「動作」分開，是整理程式時很常用的想法。

</details>

## 7. 華氏轉攝氏

寫寫看 · 讀完第 22 集

請使用者輸入華氏溫度，印出攝氏溫度。公式是：先減 32，再乘以 5，最後除以 9。輸入 `212` 應該得到 `100`。

這一題要在自己的電腦上執行。

<details>
<summary>提示</summary>

溫度可能有小數，所以用 `parse::<f64>()`。算式裡的數字也要寫成浮點數，例如 `32.0`。

</details>

<details>
<summary>解答</summary>

```rust,no_run
fn main() {
    println!("請輸入華氏溫度：");

    let mut input = String::new();
    std::io::stdin().read_line(&mut input).expect("讀取失敗");
    let fahrenheit = input.trim().parse::<f64>().expect("不是數字");

    let celsius = (fahrenheit - 32.0) * 5.0 / 9.0;
    println!("攝氏 {} 度", celsius);
}
```

括號不能省。少了它，會先算 `32.0 * 5.0 / 9.0`。

</details>

## 8. 幾步會變成 1？

讀讀看 · 讀完第 24 集

```rust,editable
fn main() {
    let mut n = 6;
    let mut steps = 0;

    while n != 1 {
        if n % 2 == 0 {
            n /= 2;
        } else {
            n = n * 3 + 1;
        }
        steps += 1;
    }

    println!("{}", steps);
}
```

不要執行，用紙筆追蹤 `n` 的變化。會印出多少？

<details>
<summary>提示</summary>

`n` 是偶數就除以 2，是奇數就乘以 3 再加 1。從 6 開始：6、3、10……

</details>

<details>
<summary>解答</summary>

```text
8
```

`n` 依序是 6、3、10、5、16、8、4、2、1，中間走了 8 步。

這個規則很有名，叫**考拉茲猜想**：不管從哪個正整數開始，好像最後都會變成 1，但到現在還沒有人能證明一定如此。所以光看程式碼，其實沒有人敢保證這個 `while` 對每個 `n` 都會停下來。

</details>

## 9. 加不起來的總和

修修看 · 讀完第 25 集

這段程式想算 1 加到 5，應該要印出 15。它可以編譯，卻印出 5。問題在哪裡？

```rust,editable
fn main() {
    for i in 1..=5 {
        let mut total = 0;
        total += i;

        if i == 5 {
            println!("{}", total);
        }
    }
}
```

<details>
<summary>提示</summary>

`total` 在每一輪開始的時候是多少？

</details>

<details>
<summary>解答</summary>

`total` 建立在迴圈裡面，所以每一輪都是全新的 0，之前加的全部不見了。要跨輪保留的東西，得放在迴圈外面：

```rust
fn main() {
    let mut total = 0;
    for i in 1..=5 {
        total += i;
    }
    println!("{}", total);
}
```

印出結果也順便移到迴圈後面，就不用再檢查 `i == 5` 了。

這一題提醒我們：能編譯，不代表程式做的是你想要的事。編譯器抓得到型別和作用域的錯誤，抓不到「想錯了」。

</details>

## 10. 星星三角形

寫寫看 · 讀完第 26 集

印出這個圖案：

```text
*
**
***
****
*****
```

<details>
<summary>提示</summary>

外層迴圈決定現在是第幾排，內層迴圈決定這一排要印幾顆星星。內層的範圍可以用外層的變數。

</details>

<details>
<summary>解答</summary>

```rust
fn main() {
    for row in 1..=5 {
        for _star in 0..row {
            print!("*");
        }
        println!();
    }
}
```

`0..row` 剛好有 `row` 個數，所以第一排印一顆，第五排印五顆。`_star` 前面的底線是告訴編譯器「我知道沒有用到它」，第 2 章第 3 集會說明。

</details>

## 11. 它在找什麼？

讀讀看 · 讀完第 27 集

這段程式會印出哪些數字？它們有什麼共同點？

```rust,editable
fn main() {
    'outer: for n in 2..=20 {
        for d in 2..n {
            if n % d == 0 {
                continue 'outer;
            }
        }
        println!("{}", n);
    }
}
```

<details>
<summary>提示</summary>

`n % d == 0` 的意思是「`n` 可以被 `d` 整除」。遇到這種情況，這個 `n` 會怎麼樣？

</details>

<details>
<summary>解答</summary>

```text
2
3
5
7
11
13
17
19
```

它們都是**質數**：除了 1 和自己，沒有別的數能整除它。

對每個 `n`，內層迴圈拿 2 到 `n - 1` 的每個數去試除。只要有一個能整除，`continue 'outer` 就放棄這個 `n`，換下一個。走得到 `println!` 的，就是全部試過都不能整除的。

`n` 是 2 的時候，`2..2` 是空的範圍，內層一次都不會執行，所以 2 直接被印出來。

</details>
