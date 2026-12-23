# `use` bound

## 本集目標

精確地說明回傳的 `impl Trait` 借用了什麼。

> 本集補充第 5 章的 `impl Trait`。

## 正文

函數回傳 `impl Trait` 時，呼叫的人看不到真正的型別，所以它叫做 **opaque type**（不透明的型別）。那麼，編譯器怎麼知道它有沒有借用參數呢？

在 edition 2024，答案是：**一律當作有**。所有的生命週期和泛型參數，都假設可能被用到。這叫做**捕捉**（capture）。

通常這就是我們要的。但有時候明明沒有借用，也會被當成有：

```rust,compile_fail
fn make_greeting(_name: &str) -> impl Fn() {
    || println!("你好！") // 根本沒有用到 _name
}

fn main() {
    let name = String::from("小明");
    let greet = make_greeting(&name);
    drop(name); // 錯誤：greet 可能還在借用 name
    greet();
}
```

編譯器只看簽名，不看函數裡面寫了什麼。這樣以後修改裡面的內容，才不會讓別人的程式突然壞掉。

### 說清楚

用 `use<...>` 列出真的會用到的參數：

```rust,editable
fn make_greeting(_name: &str) -> impl Fn() + use<> {
    || println!("你好！")
}

fn main() {
    let name = String::from("小明");
    let greet = make_greeting(&name);
    drop(name); // 可以了
    greet();
}
```

`use<>` 裡面是空的，表示「什麼都沒有捕捉」。這是一個承諾，如果函數裡其實有借用，編譯器就會拒絕。

真的有借用的話，就把生命週期列出來：

```rust,editable
fn counter<'a>(text: &'a str, _note: &str) -> impl Fn() -> usize + use<'a> {
    move || text.chars().count()
}

fn main() {
    let text = String::from("哈囉");
    let count = {
        let note = String::from("暫時的");
        counter(&text, &note) // 只借用 text，和 note 無關
    };
    println!("{}", count());
}
```

這裡的 `use` 和引入名稱的 `use std::...` 沒有關係，只是用了同一個關鍵字。

一個 `impl Trait` 只能有一個 `use<...>`。另外，前面的條件如果已經寫到某個生命週期，例如 `impl Iterator<Item = &'a str>`，那麼 `'a` 就一定要列進去，因為它明明就用到了。

### 泛型參數一定要列出來

目前有一個限制：型別參數和 `const` 參數**全部都要**寫進去，只有生命週期可以選擇。順序是生命週期在前面：

```rust,editable
fn repeat<T: Clone, const N: usize>(value: T) -> impl Iterator<Item = T> + use<T, N> {
    std::iter::repeat_n(value, N)
}

fn main() {
    for word in repeat::<_, 3>("Rust") {
        println!("{}", word);
    }
}
```

### `trait` 裡的 `impl Trait`

`trait` 的方法也可以回傳 `impl Trait`，每個實作可以回傳不同的型別：

```rust,editable
trait Words {
    fn words(&self) -> impl Iterator<Item = &str>;
}

struct Sentence(String);

impl Words for Sentence {
    fn words(&self) -> impl Iterator<Item = &str> {
        self.0.split_whitespace()
    }
}

fn main() {
    let sentence = Sentence(String::from("read the docs"));
    for word in sentence.words() {
        println!("{}", word);
    }
}
```

這個功能的縮寫叫做 **RPITIT**（return-position `impl Trait` in `trait`），在文件裡可能會看到。它就像一個沒有名字的 associated type。

- 如果在這裡使用 `use<...>`，`Self` 和這個 `trait` 自己的泛型參數，也都要列進去。
- 呼叫的人只能使用簽名裡寫出來的功能。
- 這種方法不能透過 `dyn` 呼叫。`trait` 裡的 `async fn` 也是同樣的道理，因為它就是回傳 `impl Future`。如果替這個方法加上 `where Self: Sized`，讓它退出（第 11 章第 2 集），`trait` 的其他方法就還是可以透過 `dyn` 使用。

## 重點整理

- 在 edition 2024，回傳的 `impl Trait` 預設會捕捉所有的生命週期和泛型參數。
- `use<...>` 列出真正用到的，`use<>` 表示什麼都沒有借用。
- `trait` 的方法也能回傳 `impl Trait`，但不能透過 `dyn` 呼叫。

附錄二到這裡結束，你真的把整份教學都看完了！🎉
