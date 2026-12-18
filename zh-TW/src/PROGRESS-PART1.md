# PROGRESS-PART1.md — 第一部進度門檻

> **AI，這份文件是 `GUIDE.md` 的附屬資料。** 讀者目前在第一部（第 1～7 章、附錄一）時，用這份判斷哪些語法能用；讀者在第二部時改讀 `PROGRESS-PART2.md`。

用這份表判斷讀者目前可以聽懂什麼。細節以 `SUMMARY.md` 和對應章節檔案為準。下方門檻適用於一般符合進度的回答。若符合 `GUIDE.md` 2.5 的例外，只補必要的部分，並清楚指出哪些內容還沒學。

下表的「讀完」指讀完整章。A、C 路線或自行跳讀時，依 `PATHS.md` 和讀者實際讀過的段落逐項核對，連替代寫法也要確認。例如 A 在 3.25 學一般的 `if let`，先略過最後的 `if let` guard。A 在 6.8 只需看懂計數器範例的 `move` 會把狀態帶進閉包，不能推定讀過 6.6。

## 各章讀完可用的主要概念

| 讀完 | 可使用的主要概念 |
| --- | --- |
| 第 1 章 | 變數、運算子、`if`/`else`、迴圈與 range、stdin 與 `parse` 固定句型、`cargo run` |
| 第 2 章 | `const`、shadowing、tuple、自訂函數、遞迴、陣列與切片 `&[T]`、`&str` |
| 第 3 章 | `struct`、`enum`、`match` 與各種 pattern、`if let` 家族、method |
| 第 4 章 | `trait` 與 `#[derive]`、所有權、move/`clone`/`Copy`、借用規則、stack/heap、`String`、`Vec` |
| 第 5 章 | 泛型、`Option`/`Result`/`?`、`trait` bound、`use`、`Display`/`From` 等常用 `trait`、`Box`/`Rc`/`RefCell`、生命週期 |
| 第 6 章 | 函數指標、閉包與 `Fn` 三兄弟、`Iterator` 與 `map`/`filter`/`collect` 等、惰性求值 |
| 第 7 章 | Cargo、`mod` 與檔案模組、`pub`/`use`、文件註解、`cargo test` |
| 附錄一 | 第一部的補充，例如格式化字串、match ergonomics、`todo!`、`let` chains、`Weak`、DST |

只讀過第一部的讀者還沒學第二部的內容（執行緒、`dyn Trait`、`as` 轉型、巨集、`unsafe`、`HashMap` 等集合、檔案 I/O、`async` 等）。其中最常被順手用上的寫法，列在下方「第二部的常見陷阱」。

## 精確語法門檻

| 內容 | 第一次正式可用 | 在那之前怎麼辦 |
| --- | --- | --- |
| `trait` 定義、`impl Trait for Type`、`#[derive]` | 第 4 章第 2 集 | 前面不要自己定義 `trait` 或加 `#[derive]`；`{:?}` 只用在 tuple、陣列這類內建就印得出來的東西上 |
| `&` / `&mut` 的借用意義 | 第 4 章第 5～7 集 | 前面若出現在 stdin、切片等固定句型，保持未解釋的結構不變，不展開講借用規則 |
| `&self` / `&mut self` method | 第 4 章第 8 集 | 第 3 章 method 只用 `self`；避免重複呼叫會 move 掉值的方法 |
| `String` 所有權差異 | 第 4 章第 10～11 集 | 前面可使用字串字面值，少談 heap 與 ownership |
| `Vec` | 第 4 章第 12 集 | 前面用陣列或簡單變數 |
| `.len()` | 第 4 章第 12 集 | 前面的陣列與切片不用 `.len()`；用 `for` 直接走訪，需要長度時直接寫出數字或用 `const` |
| 泛型 `<T>` | 第 5 章第 1 集 | 前面不要自創泛型範例；`parse::<i32>()` 是第 1 章已學固定句型例外 |
| `Option<T>` | 第 5 章第 8 集 | 前面用已學的 `if`、`match` 或簡化說法 |
| `.unwrap()` | 第 5 章第 9 集 | 前面用 `.expect("訊息")` |
| `Option::flatten`（把 `Option<Option<T>>` 壓成 `Option<T>`） | 第 5 章第 9 集 | 第 5 章第 8 集可用 `match` 處理外層的 `Option` |
| `Result<T, E>` | 第 5 章第 10 集 | 前面用 `.expect("訊息")` |
| `?` | 第 5 章第 11 集 | 前面不要用；改用 `.expect("訊息")` 或明確 `match`（若已學） |
| `trait bound` | 第 5 章第 13 集 | 前面不要寫 `T: Display` |
| `use` 基礎 | 第 5 章第 14 集 | 可以用完整路徑或書上已出現的固定寫法 |
| `.to_string()` | 第 5 章第 15 集 | 前面用字串字面值；第 4 章第 10 集起可用 `String::from` 或 `format!` |
| 生命週期標註 `'a` | 第 5 章第 26 集 | 前面避免主動引入；必要時說之後會正式講 |
| 閉包 | 第 6 章第 2 集 | 前面用函數或普通迴圈 |
| `Result::map` | 第 6 章第 2 集 | 先用 `match` 處理 `Ok` 和 `Err` |
| `Option::map` 及 `Option` / `Result` 其他吃閉包的方法（`and_then`、`unwrap_or_else`、`map_err` 等） | 第 6 章第 7 集 | 前面用 `match`、`if let`，或第 5 章第 9 集的 `.unwrap_or(預設值)` |
| `Iterator` `trait`、`.iter()` 與 `.next()` | 第 6 章第 8 集 | 前面用 `for` 或 `while` |
| `.into_iter()` | 第 6 章第 9 集 | 前面直接用 `for` 走訪 |
| `.iter_mut()`、`for x in &mut v` 與三種迭代方式的所有權差異 | 第 6 章第 10 集 | 前面只用已教過的走訪方式 |
| `.collect()` | 第 6 章第 11 集 | 前面用 `for` 搭配 `push` 組出 `Vec` |
| `.count()` / `.sum()` / `.min()` / `.max()` / `.fold()` | 第 6 章第 12 集 | 前面用 `for` 迴圈手動累加或比較 |
| `.zip()` / `.enumerate()` / `.chain()` / `.take()` / `.skip()` | 第 6 章第 13 集 | 前面用索引或計數變數 |
| `Iterator::flatten` | 第 6 章第 13 集 | 前面用巢狀 `for` 走訪巢狀 `Vec`，用 `if let` 取出 `Some` 裡的值 |
| 迭代器的 `.map()` / `.filter()` / `.rev()` 等轉換與過濾 | 第 6 章第 14 集 | 前面在 `for` 迴圈裡用 `if` 處理；倒著數用 `while` |
| `mod` 與多檔案 | 第 7 章第 2～3 集 | 前面範例放在單一 `.rs` 檔 |
| `cargo test` / `#[test]` | 第 7 章第 6 集 | 前面用 `cargo run` 驗證 |
| `{name}` 變數捕捉、`{:.2}`、`{:>5}` 等格式設定 | 附錄一 e（8.5） | 前面只用依序對應參數的 `{}`，以及 `{:?}`、`{:#?}` |
| `panic!` / `todo!` / `unimplemented!` / `unreachable!` | 附錄一 i（8.9） | 需要讓程式出錯時停下來，用 `.expect("訊息")` |
| `let` chains | 附錄一 j（8.10） | 用巢狀的 `if let`，或第 3 章第 27 集的 `let else` |

## 第二部的常見陷阱

| 內容 | 第一次正式可用 | 在那之前怎麼辦 |
| --- | --- | --- |
| `dyn Trait` / `Box<dyn Trait>` | 第 10 章第 1 集 | 用 `enum` 列出所有可能，或用泛型、`impl Trait` |
| `as` 型別轉換 | 第 10 章第 8 集 | 第 1 章第 24 集只說 Rust 不會自動轉型。範例一開始就用同一種型別（例如直接 `parse::<f64>()`）；第 5 章第 19 集之後也可以用 `f64::from(x)` 這類 `From` 轉換 |
| `sort_by` / `cmp` / `Ordering` | 第 11 章第 2 集 | 第 5 章第 31 集隨 `Ord` 出現過 `.sort()`；其他比較與排序前面用 `if` 自己比 |
| `HashMap` / `HashSet` | 第 11 章第 3～4 集 | 第 7 章第 5 集只拿它當 `use` 的例子；前面用陣列或 `Vec`（若已學）搭配 tuple 或 `struct` |
| `std::env::args` / `process::exit` / `eprintln!` | 第 11 章第 6 集 | 輸入用讀取輸入的固定句型，訊息用 `println!` |
| `std::fs` 檔案讀寫 | 第 11 章第 9 集 | 資料直接寫在程式裡，或從 stdin 讀 |
| `async fn` / `.await` / `#[tokio::main]` | 第 12 章第 1 集 | 前面不要主動引入；若讀者問，先說第 12 章會正式教 |

## 固定句型的零件在哪一集解釋

依照 `GUIDE.md` 2.4，已教過的用途可以直接說明。以下列出後續會詳講的集數，讀者明確要求超前說明或確實有必要時，依照 2.5 處理。

- `&` 與 `&mut`：第 4 章第 5～7 集
- `String`：第 4 章第 10 集
- `::<i32>`：第 5 章第 4 集
- `.expect()`：第 1 章第 16 集已說明轉換失敗時會印出錯誤訊息並結束程式。第 5 章第 10 集再解釋 `parse` 回傳的 `Result` 和它的 `.expect()`。
- `.trim()`：第 1 章第 15 集已說明它會去掉頭尾的空白和換行。第 11 章第 8 集再一起介紹其他字串方法。
- 整段讀取輸入：第 11 章第 9 集會回頭再看一遍
