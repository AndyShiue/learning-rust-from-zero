# GAT

## 本集目標

讓 associated type 可以帶參數。

> 本集補充第 5 章的 associated type。

## 正文

`Iterator` 的定義是這樣：

```rust,ignore
trait Iterator {
    type Item;
    fn next(&mut self) -> Option<Self::Item>;
}
```

`Item` 在實作的時候就固定了。如果我們想讓 `next` 回傳**借用自己**的東西呢？例如自己有一個緩衝區，每次把新的內容放進去，再借給外面看：

```rust,compile_fail
struct Windows {
    data: Vec<i32>,
    start: usize,
}

impl Iterator for Windows {
    type Item = &mut [i32]; // 錯誤：這個參考活多久？

    fn next(&mut self) -> Option<Self::Item> {
        let window = self.data.get_mut(self.start..self.start + 2);
        self.start += 1;
        window
    }
}

fn main() {}
```

`Item` 需要一個生命週期，而且應該是「**每次呼叫 `next` 時，借用 `self` 的那一段**」，每次都不一樣。普通的 associated type 沒有地方可以寫。

### 帶參數的 associated type

**GAT**（generic associated type）就是讓 associated type 也能有參數：

```rust,editable
trait LendingIterator {
    type Item<'a>
    where
        Self: 'a;

    fn next<'a>(&'a mut self) -> Option<Self::Item<'a>>;
}

struct Windows {
    data: Vec<i32>,
    start: usize,
}

impl LendingIterator for Windows {
    type Item<'a> = &'a mut [i32];

    fn next<'a>(&'a mut self) -> Option<Self::Item<'a>> {
        let window = self.data.get_mut(self.start..self.start + 2);
        self.start += 1;
        window
    }
}

fn main() {
    let mut windows = Windows { data: vec![1, 2, 3, 4], start: 0 };

    while let Some(window) = windows.next() {
        window[1] += window[0]; // 可以直接修改裡面的資料
        println!("{:?}", window);
    }
}
```

`Item<'a>` 不再是一個固定的型別，而是「給我一個 `'a`，我就給你一個型別」。`next` 每次都用這一次借用 `self` 的 `'a` 去產生回傳型別。

`where Self: 'a` 的意思是：既然要從 `Self` 借東西借到 `'a`，`Self` 自己至少也要能活到 `'a`。

### 一次只能借一個

這種迭代器叫做 **lending iterator**（出借的迭代器）。因為借的是 `self`，所以前一個還在用的時候，不能要下一個：

```rust,ignore
let a = windows.next();
let b = windows.next(); // 錯誤：a 還在借用
println!("{:?} {:?}", a, b);
```

這正是我們要的。兩個視窗有重疊的部分，如果同時存在，就會有兩個可變參考指向同一個元素。

普通的 `Iterator` 沒有這個限制，`collect` 就需要同時擁有所有的元素，所以 lending iterator 不能用 `collect`。

參數也可以是型別或 `const`，例如 `type Buffer<T>`，不過最常見的還是生命週期。

## 重點整理

- GAT 是帶有泛型參數的 associated type。
- 最常用來表達「回傳的東西借用了這一次的 `self`」。
- `where Self: 'a` 保證 `Self` 活得夠久。
