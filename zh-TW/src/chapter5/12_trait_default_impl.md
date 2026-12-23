# 多個方法的 `trait` 與預設實作

## 本集目標

在 `trait` 裡先寫好共用的部分。

## 正文

`trait` 可以要求好幾個方法，也可以替某些方法準備**預設實作**：

```rust,editable
trait Animal {
    fn name(&self) -> String;
    fn sound(&self) -> String;

    fn introduce(&self) -> String {
        format!("我是{}，{}！", self.name(), self.sound())
    }
}

struct Dog;
struct Cat {
    name: String,
}

impl Animal for Dog {
    fn name(&self) -> String {
        String::from("小狗")
    }
    fn sound(&self) -> String {
        String::from("汪")
    }
}

impl Animal for Cat {
    fn name(&self) -> String {
        self.name.clone()
    }
    fn sound(&self) -> String {
        String::from("喵")
    }
    fn introduce(&self) -> String {
        String::from("（不理你）")
    }
}

fn main() {
    println!("{}", Dog.introduce());
    println!("{}", Cat { name: String::from("咪咪") }.introduce());
}
```

`name` 和 `sound` 用分號結尾，實作的型別一定要提供。`introduce` 有大括號，可以不寫，直接用預設的；也可以像 `Cat` 那樣換成自己的版本。

預設實作裡可以呼叫同一個 `trait` 的其他方法。雖然還不知道 `name()` 會是什麼，但規格保證一定有。

這是很常見的設計：**要求最少的東西，換來一整組功能**。第 6 章的 `Iterator` 只要求你寫一個方法，就送你幾十個。

讀別人的 `trait` 時，先看哪些方法沒有大括號，那就是實作者真正要做的事。

## 重點整理

- `trait` 可以有很多方法。
- 有大括號的方法是預設實作，實作時可以不寫，也可以覆寫。
- 預設實作可以呼叫同一個 `trait` 的其他方法。
