# 多參數 `trait`

## 本集目標

讓 `trait` 也帶型別參數。

## 正文

「可以複製」只和自己有關。但有些能力牽涉到另一個型別，例如「可以轉換成**某個型別**」。這時候 `trait` 可以帶型別參數：

```rust,editable
trait ConvertTo<T> {
    fn convert(&self) -> T;
}

struct Celsius(f64);

impl ConvertTo<f64> for Celsius {
    fn convert(&self) -> f64 {
        self.0
    }
}

impl ConvertTo<String> for Celsius {
    fn convert(&self) -> String {
        format!("攝氏 {} 度", self.0)
    }
}

fn main() {
    let c = Celsius(36.5);
    let number: f64 = c.convert();
    let text: String = c.convert();
    println!("{} / {}", number, text);
}
```

`ConvertTo<f64>` 和 `ConvertTo<String>` 就像兩張不同的規格表，所以 `Celsius` 可以兩個都實作。

相比之下，`Clone` 沒有參數，每個型別只能實作一次。

呼叫 `c.convert()` 時，兩個都有可能，Rust 是靠變數的型別 `f64` 或 `String` 來決定用哪一個。

標準庫就有這樣的 `trait`，下一集就來看最常用的一組。

## 重點整理

- `trait 名字<T>` 可以帶型別參數，描述「和另一個型別有關」的能力。
- 同一個型別可以對不同的 `T` 各實作一次。
