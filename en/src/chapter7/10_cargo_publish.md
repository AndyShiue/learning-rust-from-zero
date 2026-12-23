# `cargo publish`

## Goal of This Episode

See how a `crate` is shared, and what version numbers mean.

## Main Text

You don't have to do this episode hands-on, but knowing the process will give you a better idea of where the `crate`s you use come from.

### Steps for Publishing

1. Log in to [crates.io](https://crates.io) with a GitHub account and create a token (a string of text used in place of a password).
2. Run `cargo login` and paste the token.
3. Add a description to `Cargo.toml`:

   ```toml
   [package]
   name = "my_math"
   version = "0.1.0"
   edition = "2024"
   description = "Some math tools"
   license = "MIT"
   repository = "https://github.com/yourname/my_math"
   ```

   `description` and `license` are required. `license` says how others may use your code. Without a license, others can't use it with confidence. Rust `crate`s very often write `"MIT OR Apache-2.0"`, meaning you can choose either one.
4. Add a `README.md` explaining how to use it; crates.io shows it on the page.
5. Make sure that the code and the documentation are in order with `cargo test` and `cargo doc`.
6. Do a rehearsal with `cargo publish --dry-run`, and see which files would be sent with `cargo package --list`, so that you don't include anything that shouldn't be public.
7. When you're sure, run `cargo publish`.

A published version **can't be deleted or overwritten**, because people may already be using it. If there really is a problem, you can use `cargo yank` to mark it as "please don't use this version anymore", without affecting those who already use it.

### A Version Number Is a Promise

The three numbers in the version `1.4.2` are called major, minor, and patch. Each has an agreed meaning, known as **SemVer** (semantic versioning):

| What changed | Which number changes | Example |
|---|---|---|
| Fixed a mistake; usage is unchanged | patch | 1.4.2 → 1.4.3 |
| Added a feature; the old usage still works | minor | 1.4.2 → 1.5.0 |
| The old usage may break | major | 1.4.2 → 2.0.0 |

A version starting with 0 means that it's still experimental, and a change in the second number may be incompatible.

`cargo update` dares to update things for you automatically precisely because it trusts everyone to keep to this agreement.

### What Counts as "Incompatible"?

Not just deleting a function. These may break other people's programs too:

- Changing the parameters or return type of a public function.
- Adding a new variant to a public `enum`, which leaves someone else's `match` one case short.
- Adding a method without a default implementation to a `trait`.
- Removing `Copy` from a type that used to have it.
- Changing behavior that the documentation describes.

This is also why Episode 4 said to start with everything private. Whatever isn't public can be changed however you like without breaking a promise.

## Recap

- Publish to crates.io with `cargo publish`; once published, it can't be deleted.
- The version number major.minor.patch says how much impact a change has.
- Changing the public API, or behavior described in the documentation, may be an incompatible change.

Congratulations on finishing Chapter 7! 🎉 Now you know how a Rust project is organized. Open any open-source project, and you should be able to find the way in from `Cargo.toml` and `lib.rs`, and follow the modules all the way through. The next chapter introduces the most commonly used tools in the standard library, so that our programs can do more practical things.
