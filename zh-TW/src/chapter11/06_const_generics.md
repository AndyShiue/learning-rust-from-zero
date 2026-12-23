# `const` generics

## 本集目標

讓陣列的長度也能當泛型參數。

## 正文

`[i32; 3]` 和 `[i32; 5]` 是不同的型別。想寫一個什麼長度都能收的函數，可以用切片 `&[i32]`。但如果想**回傳**同樣長度的陣列呢？切片做不到，因為它已經忘記長度了。

泛型參數除了型別，也可以是一個**值**：

```rust,editable
fn double_all<const N: usize>(a: [i32; N]) -> [i32; N] {
    let mut result = [0; N];
    for i in 0..N {
        result[i] = a[i] * 2;
    }
    result
}

fn main() {
    println!("{:?}", double_all([1, 2, 3])); // N 是 3
    println!("{:?}", double_all([10, 20]));  // N 是 2
}
```

`<const N: usize>` 讀作「有一個在編譯時期就決定的 `usize`，叫做 `N`」。呼叫時，Rust 會從陣列的長度推斷出來。

如果兩個參數都寫 `[i32; N]`，就等於要求它們**一樣長**。傳了不同長度的陣列，編譯時就會被擋下來，不用等到執行才檢查。

### 用型別保證大小

```rust,editable
#[derive(Debug)]
struct Matrix<const ROWS: usize, const COLS: usize> {
    data: [[f64; COLS]; ROWS],
}

impl<const R: usize, const C: usize> Matrix<R, C> {
    fn new() -> Self {
        Self { data: [[0.0; C]; R] }
    }

    fn transpose(&self) -> Matrix<C, R> {
        let mut result = Matrix::new();
        for r in 0..R {
            for c in 0..C {
                result.data[c][r] = self.data[r][c];
            }
        }
        result
    }
}

fn main() {
    let mut m = Matrix::<2, 3>::new();
    m.data[0][2] = 5.0;
    println!("{:?}", m.transpose());
}
```

看 `transpose` 的簽名就知道，2×3 的矩陣轉置後會變成 3×2。大小弄錯的話，連編譯都不會過。

### 要不要加大括號？

用 turbofish 直接寫的時候，單獨一個數字或名稱不用加，算式則要加大括號：

```rust,editable
struct Grid;

impl Grid {
    const WIDTH: usize = 4;
}

fn zeros<const N: usize>() -> [u8; N] {
    [0; N]
}

fn main() {
    println!("{:?}", zeros::<3>());
    println!("{:?}", zeros::<{ 1 + 1 }>());
    println!("{:?}", zeros::<{ Grid::WIDTH }>()); // 有 :: 也要加
}
```

大括號裡面也可以呼叫 `const fn`。目前可以用整數、`bool` 和 `char` 當作這種參數。

## 重點整理

- `<const N: usize>` 讓值成為泛型參數，最常用在陣列的長度。
- 可以在簽名裡表達大小的關係，由編譯器檢查。
- 用 turbofish 指定時，算式和有 `::` 的路徑要加大括號。
