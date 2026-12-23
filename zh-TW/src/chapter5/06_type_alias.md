# 型別別名

## 本集目標

替長的型別取一個短名字。

## 正文

型別一層包一層之後，可能變得很長。可以用 `type` 取別名：

```rust,editable
type Grid = Vec<Vec<i32>>;

fn total(grid: &Grid) -> i32 {
    let mut sum = 0;
    for row in grid {
        for n in row {
            sum += n;
        }
    }
    sum
}

fn main() {
    let grid: Grid = vec![vec![1, 2, 3], vec![4, 5, 6]];
    println!("{}", total(&grid)); // 21
}
```

`Grid` 和 `Vec<Vec<i32>>` 是**同一個型別**，兩個名字可以互相替換。

別名也可以有型別參數：

```rust,noplayground
type Pair<T> = (T, T);
#
# fn main() {
#     let _p: Pair<i32> = (1, 2);
# }
```

### 別名不會幫你檢查

```rust,editable
type Meters = f64;
type Feet = f64;

fn main() {
    let a: Meters = 3.0;
    let b: Feet = a; // 可以編譯！
    println!("{}", b);
}
```

兩個都只是 `f64` 的別名，所以混用也沒有人會攔你。想讓編譯器分辨公尺和英尺，要用第 3 章第 6 集的 `struct Meters(f64)`，那才是真正的新型別。

## 重點整理

- `type 新名字 = 型別;` 取別名，可以帶型別參數。
- 別名和原本的型別完全相同，只是比較好讀。
- 要讓編譯器區分意義不同的值，用 newtype，不是別名。
