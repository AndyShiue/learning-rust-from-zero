# orphan rule

## 本集目標

了解什麼時候可以替型別實作 `trait`。

## 正文

想讓 `Vec<i32>` 可以用 `{}` 印出來：

```rust,compile_fail
use std::fmt;

impl fmt::Display for Vec<i32> { // 錯誤：兩個都不是你的
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{} 個數字", self.len())
    }
}
#
# fn main() {}
```

規則是：`impl 某trait for 某型別` 的時候，**`trait` 和型別至少要有一個是自己的 `crate` 定義的**。這叫做 **orphan rule**（孤兒規則）。`Display` 和 `Vec` 都是標準庫的，所以不行。

### 為什麼要有這條規則？

假設沒有這個限制，而你用了兩個別人的 `crate`，一個讓 `Vec<i32>` 印成「3 個數字」，另一個印成「1, 2, 3」。你寫 `println!("{}", v)`，該用哪一個？兩個 `crate` 各自都沒錯，放在一起卻不能用了。

規定「至少一個是自己的」，就不會有兩個互不相識的人，替同一組 `trait` 和型別寫出不同的版本。

### 可以做的事

**自己的型別 + 別人的 `trait`**，一直都在做：`impl Display for Point`。

**別人的型別 + 自己的 `trait`**，也可以。這能替別人的型別加上新方法：

```rust,editable
// 最大的和最小的差多少
trait Spread {
    fn spread(&self) -> Option<i32>;
}

impl Spread for Vec<i32> {
    fn spread(&self) -> Option<i32> {
        let max = self.iter().max()?;
        let min = self.iter().min()?;
        Some(*max - *min)
    }
}

fn main() {
    println!("{:?}", vec![1, 2, 4].spread());
}
```

直接寫 `impl Vec<i32> { fn spread... }` 則不行，沒有透過 `trait` 的方法，只能加在自己的型別上。因為透過 `trait` 加的方法，要 `use` 那個 `trait` 才會出現，就算撞名也分得開。

這個技巧很常見，`crate` 叫你 `use 某某Ext;` 的時候，就是這麼一回事。

### 兩個都是別人的，怎麼辦？

用 newtype 包一層，它就是你的型別了：

```rust,editable
use std::fmt;

struct Scores(Vec<i32>);

impl fmt::Display for Scores {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        let texts: Vec<String> = self.0.iter().map(|n| n.to_string()).collect();
        write!(f, "{}", texts.join("、"))
    }
}

fn main() {
    println!("{}", Scores(vec![85, 92, 78])); // 85、92、78
}
```

（`join` 把很多個字串用指定的符號接起來。）

帶有型別參數的 `trait` 規則更細一點，例如 `impl From<自己的型別> for String` 是可以的。不用背，不行的話編譯器會說。

## 重點整理

- 實作 `trait` 時，`trait` 或型別至少一個要是自己定義的。
- 這是為了避免不同的 `crate` 互相衝突。
- 可以用自己的 `trait`，替別人的型別加上方法。
- 兩個都不是自己的時候，用 newtype 包起來。
