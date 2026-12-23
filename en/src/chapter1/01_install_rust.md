# Installing Rust

## Goal of This Episode

Install Rust on your computer and check that it works.

## Main Text

Hello, and welcome to the first episode! We won't write any code today; we'll just get our tools ready. Before you can cook, you need a pot.

If you only want to read for now, you can skip this episode. Most examples in the web version run right in your browser, so come back and install Rust when you want to write programs on your own computer.

### Installing rustup

Rust's official installer is called **rustup**. It installs and updates the compiler and the tools that go with it. Open this address in your browser:

```ignore
https://rustup.rs
```

- **Windows**: Download `rustup-init.exe`, double-click it, and press Enter to accept the defaults. If it says your computer is missing the Visual Studio C++ tools, follow the prompts to install those too.
- **macOS / Linux**: Open the Terminal, paste in this command, and press Enter to accept the defaults:

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

macOS and Linux also need the system's developer tools to put programs together. Most computers already have them. If you later see a complaint that `cc` or `linker` can't be found, run `xcode-select --install` on macOS, or `sudo apt install build-essential` on Ubuntu.

A **terminal** is a window where you control the computer by typing. On Windows, search the Start menu for "Terminal" or "PowerShell".

### Checking That It Worked

After installing, open a **new** terminal. This matters: a window that was already open before the installation may not find the new tools. Then type:

```bash
rustc --version
```

If you see a line that looks something like this, you're all set:

```ignore
rustc 1.XXX.X (xxxxxxx 20XX-XX-XX)
```

`rustc` is Rust's **compiler**, which turns the program you write into something the computer can run. We'll talk about it in the next episode. For now, it's enough that it answers.

## Recap

- Install Rust with **rustup**; if it says the system's developer tools are missing, follow the prompts to install them too.
- Open a new terminal afterwards, then check with `rustc --version`.
- `rustc` is Rust's compiler.
