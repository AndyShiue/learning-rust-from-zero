# Your First `async` Program

## Goal of This Episode

First, see what a real async program looks like.

## Main Text

Let's write a small web **server**, that is, a program that keeps waiting for others to connect and then gives them a response. Whenever someone opens the page, it tells them which visitor they are.

First create a project, and add the `crate` called **Tokio**:

```bash
cargo add tokio --features full
```

```rust,no_run
# extern crate tokio;
#
use std::sync::Arc;
use std::sync::atomic::{AtomicU64, Ordering};
use tokio::io::{AsyncBufReadExt, AsyncWriteExt, BufReader};
use tokio::net::{TcpListener, TcpStream};

async fn serve(mut socket: TcpStream, n: u64) -> std::io::Result<()> {
    let (reader, mut writer) = socket.split();

    // The browser first sends several lines of request, ending with a blank line
    let mut lines = BufReader::new(reader).lines();
    loop {
        match lines.next_line().await? {
            Some(line) if line.is_empty() => break,
            Some(_) => {}
            None => return Ok(()), // The other side closed early
        }
    }

    let body = format!("You are visitor number {}!", n);
    let response = format!(
        "HTTP/1.1 200 OK\r\n\
         Content-Type: text/plain; charset=utf-8\r\n\
         Content-Length: {}\r\n\
         Connection: close\r\n\r\n{}",
        body.len(),
        body
    );
    writer.write_all(response.as_bytes()).await
}

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let count = Arc::new(AtomicU64::new(0));
    let listener = TcpListener::bind("127.0.0.1:8080").await?;
    println!("Open http://127.0.0.1:8080 in your browser");

    loop {
        let (socket, _) = listener.accept().await?;
        let count = Arc::clone(&count);

        tokio::spawn(async move {
            let n = count.fetch_add(1, Ordering::Relaxed) + 1;
            if let Err(e) = serve(socket, n).await {
                eprintln!("Connection error: {}", e);
            }
        });
    }
}
```

You need to run this program on your own computer, and then open the address in a browser. Refresh a few times, and the number goes up. (The browser may also ask for the page's little icon, so sometimes it goes up by 2 at once.) To end it, press Ctrl+C in the terminal.

### You Can Read Most of It

- `bind`: takes the number 8080 and waits for others to connect.
- `accept`: waits until someone connects, and gets a connection, `socket`.
- `serve`: finishes reading the request from the other side, and then writes the response back. Those strange lines of text are the format that browsers require.
- `Arc` and `AtomicU64`: the shared counter we learned about in Chapter 10, Episode 7.

Only four things are new:

- **`async fn`**: this is an async function.
- **`.await`**: we may have to wait here. While waiting, let others work first.
- **`tokio::spawn`**: puts a job in the background. That's how we can go on to `accept` the next visitor while still serving one.
- **`#[tokio::main]`**: lets `main` be an `async fn`.

It looks a lot like an ordinary program, just with `.await` added where waiting is needed. `accept` waits for a visitor, `next_line` waits for data to arrive, and `write_all` waits for data to be sent out.

### What Does "Async" Mean?

**Synchronous** means finishing one thing before doing the next. When there's something to wait for, you just stand there and wait. All the programs we've written so far are like this.

**Asynchronous**, or async for short, means getting something started first, doing other things while waiting, and coming back to carry on once the result is ready.

### What Is Tokio?

To run an async program, someone has to be in charge of arranging things: who's waiting, and who can continue. This role is called the **runtime**.

Rust's standard library only specifies the "interface" of async and doesn't come with a runtime, so that everyone can choose one that fits their needs. A server and a tiny chip need very different things. Tokio is the most widely used runtime.

## Recap

- `async fn` is an async function, and `.await` means "wait here, but let others work first".
- `tokio::spawn` puts a job in the background.
- The standard library doesn't come with a runtime. The most common one is Tokio, started with `#[tokio::main]`.
