# associated `const`

## 本集目標

替型別加上屬於它的常數。

## 正文

標準庫裡就有很多例子，像 `i32::MAX` 就是 `i32` 能存的最大數字。自己的型別也可以有：

```rust,editable
struct Player {
    hp: i32,
}

impl Player {
    const MAX_HP: i32 = 100;

    fn new() -> Self {
        Self { hp: Self::MAX_HP }
    }

    fn heal(&mut self, amount: i32) {
        self.hp = (self.hp + amount).min(Self::MAX_HP);
    }
}

fn main() {
    let mut p = Player::new();
    p.hp = 95;
    p.heal(20);
    println!("{} / {}", p.hp, Player::MAX_HP);
}
```

它和放在外面的 `const` 差不多，只是名字屬於 `Player`，不會和別的 `MAX_HP` 混在一起。

### 放在 `trait` 裡

讓每個型別提供自己的值：

```rust,editable
trait Animal {
    const LEGS: u32;
    const NAME: &str = "某種動物"; // 可以有預設值
}

struct Dog;
struct Bird;

impl Animal for Dog {
    const LEGS: u32 = 4;
    const NAME: &str = "狗";
}

impl Animal for Bird {
    const LEGS: u32 = 2;
}

fn introduce<A: Animal>() {
    println!("{}有 {} 隻腳", A::NAME, A::LEGS);
}

fn main() {
    introduce::<Dog>();
    introduce::<Bird>();
}
```

`introduce` 沒有收到任何值，只靠型別就知道要印什麼。

`trait` 裡可以規定的東西，到這裡就齊了：方法、關聯函數、associated type、associated `const`。

## 重點整理

- `impl` 裡可以放 `const`，用 `型別::名稱` 取得。
- `trait` 也可以規定常數，並給預設值。
