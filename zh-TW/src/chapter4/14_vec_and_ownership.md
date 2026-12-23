# `Vec` 與所有權

## 本集目標

走訪和傳遞 `Vec` 的時候，不小心弄丟它。

## 正文

### 走訪時的 `&`

```rust,compile_fail
fn main() {
    let names = vec![String::from("小明"), String::from("小華")];

    for name in names {
        println!("{}", name);
    }

    println!("{}", names.len()); // 錯誤：names 已經被用掉了
}
```

`for name in names` 會把整個 `Vec` 拿走，再一個一個把裡面的 `String` 交給 `name`。每一輪結束，那個 `String` 就被清理掉。

只是想看看的話，借用就好：

```rust,editable
fn main() {
    let names = vec![String::from("小明"), String::from("小華")];

    for name in &names {
        println!("{}", name); // name 的型別是 &String
    }

    println!("總共 {} 個人", names.len());
}
```

`in &names` 走訪的是借來的 `Vec`，所以每次拿到的 `name` 也是借來的。

同樣的道理，也不能用 `let n = names[0];` 把裡面的 `String` 搬走，`Vec` 不能中間空一格。寫 `&names[0]` 借來看，或 `names[0].clone()` 抄一份。

### 參數用切片

`String` 和 `&str` 是一對，`Vec` 和切片也是：

| 擁有 | 借用 |
|---|---|
| `String` | `&str` |
| `Vec<i32>` | `&[i32]` |

所以只需要讀的函數，參數寫切片。`&Vec<i32>` 會自動轉成 `&[i32]`：

```rust,editable
fn average(scores: &[i32]) -> i32 {
    let mut total = 0;
    let mut count = 0;
    for score in scores {
        total += score;
        count += 1;
    }
    if count == 0 { 0 } else { total / count }
}

fn main() {
    let scores = vec![85, 92, 78];
    println!("{}", average(&scores));      // 85，Vec 可以傳
    println!("{}", average(&scores[1..])); // 85，一部分也可以
    println!("{}", average(&[60, 80]));    // 70，陣列也可以
    println!("{:?} 還在", scores);
}
```

`scores` 是借來的，所以走訪時拿到的 `score` 也是借來的，型別是 `&i32`，和上面走訪 `&names` 的時候一樣。`total += score` 不用寫 `*`，是因為標準庫讓整數可以直接和 `&i32` 做加減乘除。比大小就沒有這種方便了，`score > 60` 兩邊的型別不同，不能編譯，要寫成 `*score > 60`。

如果函數要**修改**每個元素，但不會增減個數，參數就寫 `&mut [i32]`。

### 一邊走訪，一邊新增？

```rust,compile_fail
fn main() {
    let mut nums = vec![1, 2, 3];
    for n in &nums {
        nums.push(*n); // 錯誤：正在走訪，不能修改
    }
}
```

`push` 可能會讓 `Vec` 搬家，那走訪到一半的 `for` 就會看著已經歸還的記憶體。這是借用規則很實際的用途：在很多語言裡，這段程式可以編譯，然後在某一天莫名其妙地壞掉。

正確的做法是先把要加的東西放在另一個 `Vec`，走訪完再加進去。

## 重點整理

- `for x in v` 會把 `v` 用掉；`for x in &v` 只是借用，`x` 會是參考。
- 不能把元素從 `Vec` 裡搬走，用借用或 `clone`。
- `Vec<T>` 和 `&[T]`，就像 `String` 和 `&str`：一個擁有，一個借用。
- 只讀的參數寫 `&[T]`；走訪它拿到的是 `&T`，需要值的時候加上 `*`。
- 走訪的時候不能同時增減元素。

恭喜你完成了第 4 章！🎉 這是整份教學最關鍵的一章。所有權保證記憶體會剛好歸還一次，借用讓大家不必一直搬來搬去，而編譯器會在程式執行前檢查好一切。如果還有點模糊，很正常，後面每一章都會不斷用到它們，自然會越來越熟。
