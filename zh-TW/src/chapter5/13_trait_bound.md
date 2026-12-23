# `trait` bound

## 本集目標

要求型別參數必須有某種能力。

## 正文

```rust,compile_fail
fn make_two<T>(x: &T) -> (T, T) {
    (x.clone(), x.clone()) // 錯誤：不是每個 T 都有 clone
}
#
# fn main() {}
```

`T` 可以是**任何**型別，包括沒有 `Clone` 的型別，所以編譯器不讓你呼叫 `clone`。

把要求講清楚就好：

```rust,editable
fn make_two<T: Clone>(x: &T) -> (T, T) {
    (x.clone(), x.clone())
}

fn main() {
    println!("{:?}", make_two(&5));
    println!("{:?}", make_two(&String::from("茶")));
}
```

`T: Clone` 讀作「`T` 必須有 `Clone`」，叫做 **`trait` bound**（約束）。它像一份雙方都要遵守的合約：

- 對**寫函數的人**：可以放心使用 `Clone` 的方法，但其他能力都不能假設。
- 對**呼叫的人**：只能傳符合條件的型別。

所以出錯的時候，一定能分清楚是誰的責任。編譯器檢查函數內容時，只看約束，不必等到有人呼叫。

### 自己的 `trait` 也可以

```rust,editable
trait Area {
    fn area(&self) -> f64;
}

struct Square(f64);
struct Circle(f64);

impl Area for Square {
    fn area(&self) -> f64 {
        self.0 * self.0
    }
}

impl Area for Circle {
    fn area(&self) -> f64 {
        3.14 * self.0 * self.0
    }
}

fn bigger_than<T: Area>(shape: &T, limit: f64) -> bool {
    shape.area() > limit
}

fn main() {
    println!("{}", bigger_than(&Square(2.0), 5.0)); // false
    println!("{}", bigger_than(&Circle(2.0), 5.0)); // true
}
```

`bigger_than` 不在乎它是方形還是圓形，只在乎能不能算面積。之後新增三角形，這個函數一個字都不用改。

### 有條件的 `impl`

約束也能放在 `impl` 上：

```rust,editable
struct Pair<T> {
    first: T,
    second: T,
}

impl<T: Clone> Pair<T> {
    fn to_tuple(&self) -> (T, T) {
        (self.first.clone(), self.second.clone())
    }
}

fn main() {
    let p = Pair { first: 1, second: 2 };
    println!("{:?}", p.to_tuple());
}
```

「只有當 `T` 有 `Clone` 時，`Pair<T>` 才有 `to_tuple`。」其他的 `Pair` 還是可以建立，只是沒有這個方法。

`struct` 和 `enum` 的定義上也能寫約束，但通常不需要。把約束放在真正用到它的 `impl` 或函數上，限制比較少。

## 重點整理

- `<T: 某trait>` 要求 `T` 必須有那種能力。
- 函數裡只能使用約束保證過的能力。
- `impl<T: Clone> Pair<T>` 只替符合條件的型別加方法。
