# Step 8: Letting Many People Use It Together

The last requirement: everyone in the family should be able to do the bookkeeping from their own computer.

You may think that this needs big changes. But look at `App::handle`: it takes a line of text and returns some text. It never knows whether the text came from the keyboard or from a network. So we **don't have to change a single line of the old code**. We only need to write one more entrance:

```bash
cargo add tokio --features full
```

```rust,ignore
// src/bin/server.rs
use bookkeeping::app::App;
use bookkeeping::storage::FileStorage;
use std::error::Error;
use std::io;
use std::sync::{Arc, Mutex};
use tokio::io::{AsyncBufReadExt, AsyncWriteExt, BufReader};
use tokio::net::{TcpListener, TcpStream};
use tokio::task::spawn_blocking;

type SharedApp = Arc<Mutex<App<FileStorage>>>;

async fn serve(socket: TcpStream, app: SharedApp) -> io::Result<()> {
    let (reader, mut writer) = socket.into_split();
    let mut lines = BufReader::new(reader).lines();

    while let Some(line) = lines.next_line().await? {
        let app = Arc::clone(&app);
        // This reads and writes files, so hand it to a thread that's allowed to get stuck
        let reply = spawn_blocking(move || {
            let mut app = app.lock().expect("The lock is broken");
            match app.handle(&line) {
                Ok(reply) => reply,
                Err(e) => format!("Error: {}", e),
            }
        })
        .await
        .map_err(io::Error::other)?;

        writer.write_all(format!("{}\n", reply).as_bytes()).await?;
    }
    Ok(())
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn Error>> {
    let app = Arc::new(Mutex::new(App::open(FileStorage::new("ledger.txt"))?));
    let listener = TcpListener::bind("127.0.0.1:7878").await?;
    println!("Waiting for connections on 127.0.0.1:7878");

    loop {
        let (socket, _) = listener.accept().await?;
        let app = Arc::clone(&app);
        tokio::spawn(async move {
            if let Err(e) = serve(socket, app).await {
                eprintln!("Connection error: {}", e);
            }
        });
    }
}
```

Then write a tiny client that sends what's typed on the keyboard, and prints what it receives:

```rust,ignore
// src/bin/client.rs
use std::io::{self, Write};
use std::net::TcpStream;
use std::thread;

fn main() -> io::Result<()> {
    let mut socket = TcpStream::connect("127.0.0.1:7878")?;
    let mut incoming = socket.try_clone()?;
    thread::spawn(move || io::copy(&mut incoming, &mut io::stdout()));

    for line in io::stdin().lines() {
        writeln!(socket, "{}", line?)?;
    }
    Ok(())
}
```

Each file in `src/bin/` becomes a separate program. First start the server in one terminal, and then open several more terminals to run clients:

```bash
cargo run --bin server
```

```bash
cargo run --bin client
```

The original version is still there. Since there are now several programs, you have to run it with `cargo run --bin bookkeeping`.

`127.0.0.1` only accepts connections from the same computer. To really let other computers use it, you'd also have to handle logging in and encryption, and limit how much data each person can send. Whatever you do, don't put it on the internet as it is.

## The Thinking behind This Step

**A small decision made early on has paid off.** Step 4 had `execute` return a `String` instead of printing directly. If we'd written `println!` back then, we'd now have to find every one of those places and change them.

**The core is still an ordinary program.** Only the outermost `server.rs` uses `async`. The ledger, the commands, and the storage are all ordinary functions, just as easy to understand and just as easy to test as before.

**The shape of the whole project** is like this:

```ignore
  main.rs       server.rs     how to talk to the outside
     |              |
     +------+-------+
            v
         app.rs               connects the rules
            |
     +------+-------+
     |              v
     |          storage.rs    storage: a file is just lines of commands
     |              |
     +------+-------+
            v
       command.rs             understands and executes commands
            |
            v
        ledger.rs             the core: what a ledger is
```

An arrow means "uses", and all of them point down. The higher something is, the more often it changes, and the lower it is, the more stable it is. Nobody drew this picture at the beginning. It's what gradually grew out of putting things in a more suitable place each time a new requirement came along.

The project ends here. You can go on to add deleting, dates, or monthly budgets, or simply switch to something you want to make yourself.
