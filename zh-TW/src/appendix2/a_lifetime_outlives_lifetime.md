# `'a: 'b`

## 本集目標

表達「這段生命週期至少和那段一樣長」。

> 本集補充第 5 章的生命週期。

## 正文

第 5 章第 26 集看過 `T: 'a`，意思是 `T` 裡面的參考至少能活到 `'a`。冒號的兩邊也可以都是生命週期：

```rust,ignore
'a: 'b // 'a 至少和 'b 一樣長
```

讀成「`'a` 活得過 `'b`」。

### 什麼時候需要？

假設有一份設定，從頭到尾都在。每次請求可以指定語言，沒有指定就用設定裡的預設值：

```rust,compile_fail
struct Config {
    default_language: String,
}

fn pick_language<'c, 'r>(config: &'c Config, requested: Option<&'r str>) -> &'r str {
    match requested {
        Some(language) => language,
        None => &config.default_language, // 錯誤
    }
}

fn main() {}
```

回傳型別說結果能活到 `'r`。但是 `None` 的情況，回傳的東西是從 `config` 借來的，只保證能活到 `'c`。編譯器不知道 `'c` 和 `'r` 誰比較長，所以不答應。

我們知道設定會活得比較久，只要告訴編譯器就好：

```rust,editable
struct Config {
    default_language: String,
}

fn pick_language<'c, 'r>(config: &'c Config, requested: Option<&'r str>) -> &'r str
where
    'c: 'r,
{
    match requested {
        Some(language) => language,
        None => &config.default_language,
    }
}

fn main() {
    let config = Config { default_language: String::from("zh-TW") };
    {
        let requested = String::from("en");
        println!("{}", pick_language(&config, Some(&requested)));
    }
    println!("{}", pick_language(&config, None));
}
```

有了 `'c: 'r`，編譯器就能把 `&'c str` **縮短**成 `&'r str` 使用。活得久的東西，當然可以拿來短暫地用一下。

### 兩層參考

這種寫法最常出現在「參考裡面還有參考」的型別。例如標準庫用來輸出 `Debug` 的工具：

```rust,ignore
pub struct DebugStruct<'a, 'b: 'a> {
    fmt: &'a mut Formatter<'b>,
    // ...
}
```

- `'b`：`Formatter` 裡面的輸出目標，借用了多久。
- `'a`：`DebugStruct` 借用 `Formatter` 多久。

裡面的東西一定要活得比外面久，所以是 `'b: 'a`。

為什麼不乾脆都用同一個 `'a`？試試看就知道：

```rust,compile_fail
struct Output<'t> {
    text: &'t mut String,
}

struct Writer<'a> {
    output: &'a mut Output<'a>, // 兩層被綁成一樣長
}

fn write_twice(output: &mut Output) {
    let first = Writer { output };
    first.output.text.push('一');
    let second = Writer { output }; // 錯誤
    second.output.text.push('二');
}

fn main() {}
```

`Output` 裡面的 `String` 要借用很久，結果 `Writer` 也被迫借用一樣久，第一個用完之後，`output` 還是還不回來。分成兩個生命週期就沒問題了：

```rust,editable
struct Output<'t> {
    text: &'t mut String,
}

struct Writer<'a, 't: 'a> {
    output: &'a mut Output<'t>,
}

fn write_twice(output: &mut Output) {
    let first = Writer { output };
    first.output.text.push('一');
    let second = Writer { output };
    second.output.text.push('二');
}

fn main() {
    let mut text = String::new();
    write_twice(&mut Output { text: &mut text });
    println!("{}", text);
}
```

### 只能縮短，不能延長

`'a: 'b` 是在描述一個事實，不會讓任何東西活得更久。用它把短的參考變成長的，編譯器不會答應。

平常呼叫別人的函數時，編譯器會自己推斷，不需要寫這些。只有在設計這類函數和型別的時候才會用到。

## 重點整理

- `'a: 'b` 表示 `'a` 至少和 `'b` 一樣長。
- 有了這個保證，`&'a T` 就可以當成 `&'b T` 使用。
- 參考裡面還有參考時，通常要分成兩個生命週期。
