# 第 3 章習題

這裡的題目全部選做。五種題型的說明在[第 1 章習題](../chapter1/exercises.md)的開頭。

## 1. 長方形

寫寫看 · 讀完第 5 集

定義一個 `Rectangle`，有 `width` 和 `height` 兩個 `i32` 欄位。替它加上：

- `new(width, height)`：建立一個長方形。
- `area`：算出面積。

<details>
<summary>提示</summary>

`new` 沒有 `self`，用 `::` 呼叫；`area` 有 `self`，用 `.` 呼叫。

</details>

<details>
<summary>解答</summary>

```rust
struct Rectangle {
    width: i32,
    height: i32,
}

impl Rectangle {
    fn new(width: i32, height: i32) -> Self {
        Self { width, height }
    }

    fn area(self) -> i32 {
        self.width * self.height
    }
}

fn main() {
    let r = Rectangle::new(4, 5);
    println!("{}", r.area());
}
```

參數和欄位同名，所以 `new` 裡可以用 field shorthand。

</details>

## 2. 新的燈號

修修看 · 讀完第 9 集

有人替紅綠燈加上了「閃黃燈」，程式就不能編譯了。請修好它。

```rust,editable,compile_fail
enum Light {
    Red,
    Yellow,
    Green,
    BlinkingYellow,
}

fn advice(light: Light) -> i32 {
    // 回傳建議的速度
    match light {
        Light::Red => 0,
        Light::Yellow => 20,
        Light::Green => 50,
    }
}

fn main() {
    println!("{}", advice(Light::Green));
    println!("{}", advice(Light::BlinkingYellow));
}
```

修好之後想一想：如果原本的最後一個分支寫的是 `_ => 50`，會發生什麼事？

<details>
<summary>提示</summary>

`match` 必須處理所有可能。

</details>

<details>
<summary>解答</summary>

補上漏掉的變體，速度多少由你決定，例如：

```rust
enum Light {
    Red,
    Yellow,
    Green,
    BlinkingYellow,
}

fn advice(light: Light) -> i32 {
    match light {
        Light::Red => 0,
        Light::Yellow => 20,
        Light::Green => 50,
        Light::BlinkingYellow => 30,
    }
}

fn main() {
    println!("{}", advice(Light::Green));
    println!("{}", advice(Light::BlinkingYellow));
}
```

如果原本用了 `_ => 50`，程式照樣可以編譯，但閃黃燈會建議你開 50。編譯器不會提醒，要等有人發現才知道。這就是第 16 集說「用在 `enum` 上要想一下」的意思。

</details>

## 3. `struct` 還是 `enum`？

想想看 · 讀完第 12 集

下面四樣東西，你會用 `struct` 還是 `enum` 來描述？各有哪些欄位或變體？

1. 一張電影票：片名、座位號碼、票價。
2. 紅綠燈現在的燈號。
3. 付款方式：現金；信用卡，要記卡號；行動支付，要記是哪一家。
4. 一筆訂單：編號、金額、付款方式。

<details>
<summary>提示</summary>

問自己：這些東西是「全部都有」，還是「只會是其中一種」？第 4 個會用到第 3 個的答案。

</details>

<details>
<summary>解答</summary>

```rust
struct Ticket {
    title: String,
    seat: i32,
    price: i32,
}

enum Light {
    Red,
    Yellow,
    Green,
}

enum Payment {
    Cash,
    Card { number: String },
    MobilePay { company: String },
}

struct Order {
    id: i32,
    amount: i32,
    payment: Payment,
}
#
# fn main() {}
```

（欄位要放字串時，這裡寫了 `String`，第 4 章第 3 集會介紹它。）

電影票的三樣資料**同時存在**，所以是 `struct`。燈號和付款方式每次**只會是一種**，所以是 `enum`，而且每一種付款方式只帶自己需要的資料。

訂單是最常見的組合：外面是 `struct`，其中一個欄位是 `enum`。真正的軟體裡，大部分的資料都是這樣一層一層組起來的。

</details>

## 4. 每一格都有意義嗎？

改改看 · 讀完第 13 集

有人用 `struct` 記錄門的狀態：

```rust,editable
struct Door {
    is_open: bool,
    is_locked: bool,
    open_angle: i32, // 開著的時候，開了幾度
}

fn describe(door: Door) {
    if door.is_open {
        println!("開了 {} 度", door.open_angle);
    } else if door.is_locked {
        println!("鎖上了");
    } else {
        println!("關著，沒有鎖");
    }
}

fn main() {
    describe(Door { is_open: true, is_locked: false, open_angle: 45 });
    describe(Door { is_open: false, is_locked: true, open_angle: 0 });
}
```

這種寫法可以建立出哪些**沒有道理**的門？請改用 `enum`，讓那些門根本寫不出來。

<details>
<summary>提示</summary>

又開著又鎖上的門、關著卻開了 45 度的門。合理的狀態其實只有三種，哪一種需要帶資料？

</details>

<details>
<summary>解答</summary>

```rust
enum Door {
    Open(i32),
    Closed,
    Locked,
}

fn describe(door: Door) {
    match door {
        Door::Open(angle) => println!("開了 {} 度", angle),
        Door::Closed => println!("關著，沒有鎖"),
        Door::Locked => println!("鎖上了"),
    }
}

fn main() {
    describe(Door::Open(45));
    describe(Door::Locked);
}
```

角度只有開著的時候才有意義，所以只有 `Open` 帶著它。原本的寫法有很多種組合是矛盾的，每個用到 `Door` 的函數都得小心；現在矛盾的狀態連寫都寫不出來。

設計型別的時候，可以常常問自己這個問題：**我能不能用它做出一個不合理的值？**

</details>

## 5. 誰先符合？

讀讀看 · 讀完第 18 集

```rust,editable
struct Order {
    amount: i32,
    is_member: bool,
}

fn shipping(order: Order) -> i32 {
    match order {
        Order { amount: 1000.., .. } => 0,
        Order { is_member: true, .. } => 30,
        Order { amount: ..100, is_member: false } => 100,
        Order { .. } => 60,
    }
}

fn main() {
    println!("{}", shipping(Order { amount: 50, is_member: false }));
    println!("{}", shipping(Order { amount: 50, is_member: true }));
    println!("{}", shipping(Order { amount: 1500, is_member: false }));
    println!("{}", shipping(Order { amount: 500, is_member: false }));
}
```

四張訂單的運費各是多少？

<details>
<summary>提示</summary>

由上往下，一個分支一個分支比對。`1000..` 是 1000 以上，`..100` 是小於 100。

</details>

<details>
<summary>解答</summary>

```text
100
30
0
60
```

第一張：不到 1000，不是會員，而且小於 100，所以是第三個分支。第二張在第二個分支就符合了，不會走到第三個。

用一句話說：「滿 1000 免運；會員 30 元；其他人買不到 100 元要 100 元，不然是 60 元。」

</details>

## 6. 永遠中獎

修修看 · 讀完第 20 集

這段程式能編譯（只有警告），但不管 `number` 是多少，都會印出「中獎了！」。為什麼？

```rust,editable
fn main() {
    let lucky = 7;
    let number = 3;

    match number {
        lucky => println!("中獎了！"),
        _ => println!("沒中"),
    }
}
```

<details>
<summary>提示</summary>

在 pattern 裡單獨寫一個名字，是什麼意思？

</details>

<details>
<summary>解答</summary>

pattern 裡的 `lucky` 是一個**新的變數**，什麼值都符合，和外面的 `lucky` 沒有關係。編譯器的警告其實已經說了：第二個分支永遠輪不到。

要和外面的變數比較，得寫在 guard 裡：

```rust
fn main() {
    let lucky = 7;
    let number = 3;

    match number {
        n if n == lucky => println!("中獎了！"),
        _ => println!("沒中"),
    }
}
```

如果中獎號碼是固定的，也可以改成 `const LUCKY: i32 = 7;`，那麼在 pattern 裡寫 `LUCKY`，就真的會比較它的值。只看兩個值是否相等的話，用 `if number == lucky` 當然最簡單。

</details>

## 7. 頭尾一樣嗎？

寫寫看 · 讀完第 22 集

寫一個函數 `same_ends(nums: &[i32]) -> bool`，判斷第一個和最後一個元素是不是相等。空的切片，或只有一個元素的，都算 `true`。

<details>
<summary>提示</summary>

用 `match` 分成三種情況：`[]`、只有一個、兩個以上。前兩種可以用 `|` 合在一起。

</details>

<details>
<summary>解答</summary>

```rust
fn same_ends(nums: &[i32]) -> bool {
    match nums {
        [] | [_] => true,
        [first, .., last] => first == last,
    }
}

fn main() {
    println!("{}", same_ends(&[1, 2, 1])); // true
    println!("{}", same_ends(&[1, 2, 3])); // false
    println!("{}", same_ends(&[]));        // true
}
```

如果用 `nums[0]` 來寫，就得自己記得先檢查是不是空的，忘了就會 panic。

</details>

## 8. 旋轉門

讀讀看 · 讀完第 23 集

捷運站的旋轉門平常是鎖住的，投幣之後可以推過去一個人，然後又鎖上：

```rust,editable
enum Gate {
    Locked,
    Unlocked,
}

enum Event {
    Coin,
    Push,
}

fn next(gate: Gate, event: Event) -> Gate {
    match (gate, event) {
        (Gate::Locked, Event::Coin) => {
            println!("請通過");
            Gate::Unlocked
        }
        (Gate::Locked, Event::Push) => {
            println!("請先投幣");
            Gate::Locked
        }
        (Gate::Unlocked, Event::Push) => {
            println!("歡迎");
            Gate::Locked
        }
        (Gate::Unlocked, Event::Coin) => {
            println!("謝謝你的捐款");
            Gate::Unlocked
        }
    }
}

fn main() {
    let events = [Event::Push, Event::Coin, Event::Coin, Event::Push, Event::Push];
    let mut gate = Gate::Locked;

    for event in events {
        gate = next(gate, event);
    }
}
```

會依序印出哪五行？

<details>
<summary>提示</summary>

拿一張紙記下「現在是鎖住還是打開」，每遇到一個事件就查一次表。

</details>

<details>
<summary>解答</summary>

```text
請先投幣
請通過
謝謝你的捐款
歡迎
請先投幣
```

這種「目前的狀態加上發生的事，決定下一個狀態」的程式，叫做**狀態機**。`match (gate, event)` 把兩種狀態和兩種事件排成一張表，四格都要填，編譯器會檢查有沒有漏。

它在真實的軟體裡到處都是：登入流程、遊戲角色的動作、網路連線。到了第 12 章，你會發現 `async` 背後也是一台狀態機。

</details>

## 9. 把大括號攤平

改改看 · 讀完第 30 集

這個函數的重點被包在兩層大括號裡。用 `let else` 和 guard clause 改寫，讓重點留在最外層：

```rust,editable
enum Command {
    Stop,
    Walk(i32),
}

fn run(command: Command, battery: i32) {
    if let Command::Walk(steps) = command {
        if steps <= battery {
            println!("出發！");
            println!("走 {} 步，剩下 {} 格電", steps, battery - steps);
        } else {
            println!("電量不夠");
        }
    } else {
        println!("沒有要走路");
    }
}

fn main() {
    run(Command::Walk(30), 80);
    run(Command::Walk(100), 80);
    run(Command::Stop, 80);
}
```

<details>
<summary>提示</summary>

先處理「不是走路」，再處理「電量不夠」，兩個都用 `return` 離開。

</details>

<details>
<summary>解答</summary>

```rust
enum Command {
    Stop,
    Walk(i32),
}

fn run(command: Command, battery: i32) {
    let Command::Walk(steps) = command else {
        println!("沒有要走路");
        return;
    };
    if steps > battery {
        println!("電量不夠");
        return;
    }

    println!("出發！");
    println!("走 {} 步，剩下 {} 格電", steps, battery - steps);
}

fn main() {
    run(Command::Walk(30), 80);
    run(Command::Walk(100), 80);
    run(Command::Stop, 80);
}
```

兩個版本做的事完全相同。但第二個版本裡，每個「不行」的原因和它的處理方式就在一起，不用往下找對應的 `else`。

</details>
