# 附錄二習題

這裡的題目全部選做。五種題型的說明在[第 1 章習題](../chapter1/exercises.md)的開頭。

## 1. 預設的稱呼

修修看 · 讀完〈`'a: 'b`〉

```rust,editable,compile_fail
fn nickname<'n, 'd>(name: Option<&'n str>, default: &'d str) -> &'n str {
    match name {
        Some(n) => n,
        None => default,
    }
}

fn main() {
    let default = String::from("訪客");
    println!("{}", nickname(Some("小安"), &default));
    println!("{}", nickname(None, &default));
}
```

不要把兩個生命週期合成一個，只加上一個條件，讓它通過。

<details>
<summary>提示</summary>

回傳型別說結果能活到 `'n`。`None` 的時候，回傳的東西保證能活到哪裡？

</details>

<details>
<summary>解答</summary>

```rust
fn nickname<'n, 'd>(name: Option<&'n str>, default: &'d str) -> &'n str
where
    'd: 'n,
{
    match name {
        Some(n) => n,
        None => default,
    }
}

fn main() {
    let default = String::from("訪客");
    println!("{}", nickname(Some("小安"), &default));
    println!("{}", nickname(None, &default));
}
```

`'d: 'n` 說「預設的稱呼至少活得和 `'n` 一樣久」，所以可以縮短成 `&'n str` 回傳。

這個函數其實只用一個生命週期也可以：兩個參數都寫 `&'a str`，編譯器會自動把長的縮短。需要分開寫的，多半是參考外面還包著其他東西的時候。

</details>

## 2. 能不能縮短？

想想看 · 讀完〈variance〉

假設需要裡面是 `&'短 str` 的型別，下面這些能不能直接拿來用？

1. `Option<&'static str>`
2. `&mut Vec<&'static str>`
3. `Cell<&'static str>`
4. `Box<&'static str>`

第 2 個如果可以，會發生什麼壞事？

<details>
<summary>提示</summary>

問自己：拿到它的人，有沒有機會**放進**一個活得比較短的東西？

</details>

<details>
<summary>解答</summary>

1 和 4 可以，2 和 3 不行。

`Option` 和 `Box` 直接拿到手，裡面的東西就是你的了，把它看成活得比較短沒有壞處。

第 2 個如果可以，拿到 `&mut Vec<&'短 str>` 的人就能 `push` 一個很快會消失的參考。用完之後，原本的主人還以為裡面全部都是 `&'static str`，拿出來用就會是懸垂的參考。`Cell` 也一樣，有 `&` 就能放東西進去。

關鍵不在於「外面是什麼」，而在於「能不能寫進去，寫完之後原本的主人還會不會再看」。

</details>

## 3. 公尺和英尺

寫寫看 · 讀完〈`PhantomData` 與 `PhantomPinned`〉

曾經有太空探測船，因為兩個團隊用了不同的單位而墜毀。請做一個 `Length<Unit>`，讓同樣單位的長度可以相加，不同單位的相加就不能編譯。它不能比一個 `f64` 還大。

<details>
<summary>提示</summary>

`Meter` 和 `Foot` 都是空的 `struct`，只當標籤用。`Add` 是第 11 章第 8 集學過的。

</details>

<details>
<summary>解答</summary>

```rust
use std::marker::PhantomData;
use std::ops::Add;

struct Meter;
struct Foot;

struct Length<Unit> {
    value: f64,
    unit: PhantomData<Unit>,
}

impl<Unit> Length<Unit> {
    fn new(value: f64) -> Self {
        Self { value, unit: PhantomData }
    }
}

impl<Unit> Add for Length<Unit> {
    type Output = Length<Unit>;

    fn add(self, other: Self) -> Self {
        Self::new(self.value + other.value)
    }
}

impl From<Length<Foot>> for Length<Meter> {
    fn from(length: Length<Foot>) -> Self {
        Self::new(length.value * 0.3048)
    }
}

fn main() {
    let a: Length<Meter> = Length::new(1.5);
    let b: Length<Meter> = Length::new(2.0);
    let c: Length<Foot> = Length::new(10.0);

    let sum = a + b;
    // let wrong = sum + c; // 單位不同，不能編譯
    let total = sum + c.into();
    println!("{:.3} 公尺", total.value); // 6.548 公尺
    println!("{}", size_of::<Length<Meter>>()); // 8
}
```

單位只存在於編譯的時候，執行時就是一個普通的 `f64`。轉換寫成 `From`，要混用就得清楚說出 `into()`。

</details>

## 4. 其實沒有借

修修看 · 讀完〈`use` bound〉

```rust,editable,compile_fail
fn seat_numbers(guests: &[String]) -> impl Iterator<Item = usize> {
    1..=guests.len()
}

fn main() {
    let mut guests = vec![String::from("小明"), String::from("小華")];
    let seats = seat_numbers(&guests);
    guests.push(String::from("小美")); // 臨時多了一位
    for n in seats {
        println!("{} 號", n);
    }
}
```

`seat_numbers` 回傳的只是一段數字，為什麼編譯器說 `guests` 還被借用著？

<details>
<summary>提示</summary>

編譯器只看簽名。簽名有沒有說「我沒有借用 `guests`」？

</details>

<details>
<summary>解答</summary>

```rust
fn seat_numbers(guests: &[String]) -> impl Iterator<Item = usize> + use<> {
    1..=guests.len()
}

fn main() {
    let mut guests = vec![String::from("小明"), String::from("小華")];
    let seats = seat_numbers(&guests);
    guests.push(String::from("小美"));
    for n in seats {
        println!("{} 號", n);
    }
}
```

在 edition 2024，回傳的 `impl Trait` 預設會當作借用了所有的參數。`use<>` 承諾什麼都沒有借。

注意只會印出 1 號和 2 號，因為長度在呼叫 `seat_numbers` 的時候就算好了，之後才來的客人不算。

</details>
