# `RefCell<T>`

## Goal of This Episode

Postpone borrow checking until the program runs.

## Main Text

With `Cell`, you can only take out or replace the whole thing. If there's a `String` or a `Vec` inside and you only want to add an element, you really do need to borrow what's inside. `RefCell<T>` can do that:

```rust,editable
use std::cell::RefCell;

fn main() {
    let list = RefCell::new(vec![1, 2]);

    list.borrow_mut().push(3); // Borrow it to change it
    println!("{:?}", list.borrow()); // Borrow it to look at it
}
```

- `borrow()`: like `&`, borrow to look.
- `borrow_mut()`: like `&mut`, borrow to change.

### The Rules Haven't Gone Away

The rule "many can look, or one can change" still applies; only the time of the check is different. A `RefCell` keeps track of how many are looking and whether anyone is changing it, and checks at each borrow. If you break the rule, the program panics:

```rust,should_panic
use std::cell::RefCell;

fn main() {
    let list = RefCell::new(vec![1, 2]);
    let reading = list.borrow();
    list.borrow_mut().push(3); // Panics: someone is still looking
    println!("{:?}", reading);
}
```

When does a borrow end? What `borrow()` hands you is a little pass, and the borrow is only returned when the pass **is cleaned up**. So when you're done with it, it's best to leave its scope soon, or return it early with `drop`. If you write it on a single line as `list.borrow_mut().push(3);`, it's returned as soon as that line ends.

| | When it's checked | If broken | Cost |
|---|---|---|---|
| `&`, `&mut` | Compile time | Doesn't compile | None |
| `RefCell` | Run time | Panics | A check at each borrow |

So use ordinary borrowing whenever you can. `RefCell` is for situations where "you know there's no conflict, but the compiler can't see it".

### `Rc<RefCell<T>>`: Shared and Changeable

`Rc` can be shared but not changed, and `RefCell` can be changed even with just a `&`. Put them together, and everyone shares it and everyone can change it:

```rust,editable
use std::cell::RefCell;
use std::rc::Rc;

struct Person {
    name: String,
    wallet: Rc<RefCell<i32>>,
}

impl Person {
    fn spend(&self, amount: i32) {
        *self.wallet.borrow_mut() -= amount;
        println!("{} spent {}, {} left", self.name, amount, self.wallet.borrow());
    }
}

fn main() {
    let wallet = Rc::new(RefCell::new(1000));
    let a = Person { name: String::from("Ming"), wallet: Rc::clone(&wallet) };
    let b = Person { name: String::from("Hua"), wallet: Rc::clone(&wallet) };

    a.spend(300); // 700 left
    b.spend(200); // 500 left
}
```

Take `*self.wallet.borrow_mut() -= amount` apart from the inside out: first borrow it for changing with `borrow_mut()`, then reach the number inside with `*`, and subtract `amount`. The passes you get from `borrow()` and `borrow_mut()` both have the `Deref` from Episode 30, so they can be used like references. You can put a `*` in front of them, call the methods of what's inside, and print them.

Read the type from the outside in: `Rc` allows it to have many owners, `RefCell` allows it to be changed, and `i32` is the actual data. You can take apart other layered types in the same way.

It's very convenient, but the same data can be changed from anywhere, which makes a program hard to follow. If you find yourself needing a lot of it, it's usually worth thinking again about how the data should be arranged.

## Recap

- `RefCell<T>` lends out the value inside with `borrow()` and `borrow_mut()`.
- The borrowing rules are checked at run time instead, and breaking them panics.
- `Rc<RefCell<T>>` is "shared and changeable".
- Prefer ordinary borrowing.
