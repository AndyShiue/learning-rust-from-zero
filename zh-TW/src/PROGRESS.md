# 語法從哪一集開始可以用

> 這是給 AI 助教查閱的資料，使用方法請看 `GUIDE.md`。

編號和目錄一樣：5.8 是第 5 章第 8 集，9.x 是附錄一，13.x 是附錄二。讀者讀完那一集之後，才算學過。表裡沒有的東西，請直接查 `SUMMARY.md` 和正文。

## 每一章讀完會什麼

| 讀完 | 學過的主要內容 |
|---|---|
| 第 1 章 | 變數、運算、`if`、迴圈、照抄的輸入寫法 |
| 第 2 章 | 函數、遞迴、tuple、陣列、切片 |
| 第 3 章 | `struct`、`enum`、`match` 和各種 pattern |
| 第 4 章 | 所有權、move、`Clone`／`Copy`、借用、`String`、`Vec`、簡單的 `trait` |
| 第 5 章 | 泛型、`Option`、`Result`、`?`、`trait` bound、生命週期、`Box`、`Rc`、`RefCell` |
| 第 6 章 | 閉包、迭代器和它們的方法 |
| 第 7 章 | Cargo、模組、可見性、測試、文件 |
| 第 8 章 | 排序、`HashMap`、字串方法、路徑、命令列、檔案 |
| 附錄一 | 第一部的零星補充，例如格式化、`let` chains、`Weak` |
| 第 10 章 | 執行緒、`Send`／`Sync`、`Arc`、`Mutex`、channel |
| 第 11 章 | `dyn`、運算子、`as`、巨集、`unsafe`、`static` |
| 第 12 章 | `async`、手寫 executor 與 reactor、`Pin`、Tokio 的工具 |
| 附錄二 | 比較少見的生命週期與型別功能 |

## 第一部

| 語法 | 從哪一集開始 | 在那之前怎麼辦 |
|---|---|---|
| 自訂函數 | 2.6 | 全部寫在 `main` 裡 |
| `{:?}` | 2.5 | 用 `{}` 一個一個印 |
| 陣列、切片、`&str` 參數 | 2.11～2.15 | 用幾個變數 |
| `struct`、method | 3.1～3.3 | 用 tuple 和函數 |
| `enum`、`match` | 3.7～3.8 | 用 `if`／`else if` |
| `if let`、`while let`、`let else` | 3.28～3.30 | 用 `match` |
| `String::from`、`format!`、`push_str` | 4.3 | 用寫在引號裡的文字 |
| `trait`、`impl … for …`、`#[derive]` | 4.5 | 寫一般的 method；`{:?}` 只用在內建型別上 |
| `.clone()` | 4.6 | 重新建立一個 |
| `&`、`&mut` 的意義 | 4.8～4.10 | 只在照抄的寫法和切片裡出現，不解釋 |
| `&self`、`&mut self` | 4.11 | method 用 `self`，而且每個值只呼叫一次 |
| `Vec`、`vec!`、`.len()`、索引 | 4.13 | 用陣列，長度直接寫數字 |
| `for x in &v` | 4.14 | `for x in v` |
| 泛型 `<T>` | 5.1 | 針對一種型別寫 |
| `Option`、`Some`、`None` | 5.8 | 自己定義 `enum`，或用 `bool` |
| `Option` 的 `.expect()`、`.unwrap_or()`、`.is_some()` | 5.9 | 用 `match` |
| `Result`、`Ok`、`Err` | 5.10 | 用 `.expect("訊息")` 結束程式 |
| `?` | 5.11 | 用 `match` 加上 `return` |
| `T: 能力` 的限制 | 5.13 | 不寫需要限制的泛型函數 |
| `use` | 5.14 | 寫完整路徑 |
| `impl Display`、`.to_string()` | 5.15 | 用 `{:?}` 或 `format!` |
| `impl Trait` | 5.17 | 用泛型 |
| `From`、`.into()` | 5.19 | 寫一個轉換用的函數 |
| 生命週期 `'a` | 5.23 | 回傳擁有的值，例如 `String` |
| `Box`、`Rc` | 5.28、5.29 | 避免需要共用的設計 |
| `Cell`、`RefCell` | 5.31、5.32 | 用 `&mut` |
| 閉包 | 6.2 | 用一般的函數 |
| `Option`／`Result` 的 `.map()`、`.and_then()`、`.map_err()`、`.ok_or()` | 6.7 | 用 `match`（`.map()` 從 6.2 起可以用） |
| `.iter()`、`.next()`、實作 `Iterator` | 6.8 | 用 `for` |
| `.collect()` | 6.11 | 用 `for` 加上 `push` |
| `.sum()`、`.count()`、`.max()`、`.any()`、`.find()`、`.fold()` | 6.12 | 用 `for` 自己算 |
| `.zip()`、`.enumerate()`、`.take()`、`.skip()`、`.step_by()` | 6.13 | 另外用一個變數計數 |
| 迭代器的 `.map()`、`.filter()`、`.rev()` | 6.14 | 在 `for` 裡面用 `if` |
| 自訂模組 `mod`、多個檔案 | 7.2～7.3 | 全部放在一個檔案 |
| `#[test]`、`assert_eq!`、`assert!`、`panic!` | 7.6 | 用 `cargo run` 看結果 |
| `.sort_by_key()`、`.sort_by()`、`Ordering` | 8.1 | `.sort()` 從 5.22 起可以用 |
| `HashMap`、`HashSet` | 8.2、8.3 | 用裝著 tuple 的 `Vec` |
| `.split()`、`.lines()`、`.contains()` 等字串方法 | 8.5 | 避開；`.chars()` 從 4.8 起可以用 |
| 命令列參數、`eprintln!`、`process::exit` | 8.8 | 從鍵盤輸入，用 `println!` |
| 讀寫檔案 | 8.9 | 把資料直接寫在程式裡 |
| `{name}`、`{:.2}`、`{:>5}` | 9.5 | 用 `{}` 依照順序對應 |
| `todo!`、`unimplemented!`、`unreachable!` | 9.9 | 用 `panic!` |
| `if let … && …` | 9.10 | 用兩層 `if`，或 `let else` |
| `Weak` | 9.11 | 避免互相指來指去的設計 |

## 第二部

對第一部的讀者來說，這些都還沒教。最容易不小心寫出來的是 `as`、`dyn` 和 `static`。

| 語法 | 從哪一集開始 |
|---|---|
| `thread::spawn`、`thread::sleep`、`Duration` | 10.2 |
| `Arc` | 10.6 |
| `AtomicI32` 等 atomic 型別 | 10.7 |
| `Mutex`、`RwLock` | 10.8、10.9 |
| 標準函式庫的 `mpsc` | 10.11 |
| `thread::scope` | 10.13 |
| `dyn Trait` | 11.1 |
| `Error` `trait`、`Box<dyn Error>` | 11.3 |
| `const fn`、`const` 泛型 | 11.4、11.6 |
| 替自己的型別加上 `+`、`-` 等運算子 | 11.8 |
| `as` | 11.9 |
| `macro_rules!` | 11.13 |
| `thiserror`、`anyhow` | 11.15 |
| `unsafe` | 11.16 |
| `static`、`LazyLock` | 11.17、11.18 |
| `async`、`.await`、`#[tokio::main]`、`tokio::spawn` | 12.1 |
| 自己實作 `Future` | 12.6 |
| `Waker` | 12.10 |
| `Pin` | 12.17 |
| `tokio::join!` | 12.23 |
| `Semaphore`、Tokio 的 `mpsc`、`oneshot`、`watch`、`broadcast` | 12.24～12.26 |
| `select!` | 12.28 |
| Tokio 的 `Mutex`、`RwLock`、`Notify` | 12.29 |
| `Stream` | 12.30 |
| `JoinSet` | 12.31 |
| `'a: 'b`、`for<'a>` | 13.1、13.2 |
| `PhantomData`、GAT、`async` 閉包、`use<>` | 13.4～13.7 |

## 教學裡沒有教的

這些寫法很常見，但正文沒有介紹。盡量不要使用，要用就得先說明：

- `matches!`（只在選讀的小專案裡出現）
- `mem::take`、`mem::replace`
- `.windows()`、`.chunks()`、`.position()`、`.nth()`、`.take_while()`、`.cloned()`
- `.unwrap_or_default()`、`.as_deref()`
- `.pow()`、`.abs()`、`.sqrt()`、`checked_add` 等數學方法
- 自己實作 `FromStr`

## 照抄的寫法在哪裡解釋

| 部分 | 解釋的地方 |
|---|---|
| `String::new()`、`&mut input` | 4.13 |
| `::<i32>` | 5.4 |
| `.expect("訊息")` | 5.9、5.10 |
| `std::io::stdin()` 和整段讀取輸入 | 8.9 |
