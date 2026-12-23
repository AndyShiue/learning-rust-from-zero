# Learning Rust from Zero

Hello! This tutorial is written for people who have **never written a program before**, and its goal is to help you understand the concepts in the Rust programming language. There are already plenty of Rust tutorials out there, but most of them assume that you know at least one other programming language. I hope this one can fill that gap.

Rust is powerful, programs written in it run fast, and many mistakes are caught before the program even starts running. C++, which everyone has heard of, is powerful and fast too, but it sacrifices quite a lot when it comes to safety. These characteristics also give Rust a pivotal role in this era of writing programs with AI.

## What This Tutorial Is For

There's no "homework" to hand in here, and I don't assume that you must be able to write algorithms to a particular specification. After reading it, I hope that you can:

- Look at a piece of Rust code and **understand roughly what it's doing**.
- Understand how the architecture of real software **gets designed**.

If you can't be bothered to turn on a computer, simply reading, without actually writing any code, is a viable way to learn too. The main text of every episode explains in words what the code does.

## How to Read It

I recommend reading chapter by chapter, since everything later is built on what comes before.

- **Complete beginners**: start from Chapter 1, and don't skip anything.
- **If you know another statically typed language**: you can skim Chapter 1 in a few minutes. Every episode is very short.
- **If you're not worried about missing something**: jumping straight to whatever interests you, or using the search feature to find explanations that come later, is perfectly fine too.

"Appendix I" may be called an appendix, but I recommend reading all of it. By the time you finish Part I, including Appendix I, you should be able to learn Rust's other advanced features on your own. For convenience and for completeness, Part II still goes through those features.

## There Are Exercises, If You Want to Try

At the end of every chapter, there's a page of exercises. They're all short. In some, you only guess what a program prints; in others, you repair a broken program. Each one comes with a hint and an answer.

**All of the exercises are optional.** The main text never mentions them, and skipping them won't affect the rest of your reading. At the very end, there's also a small project that's just as optional, "[The Ledger](project/README.md)", which shows how a program gradually grows from a dozen or so lines.

## The Web Version Can Run Code

There are a few buttons at the top-right corner of each code block, and one of them **runs the program right there**, with the result appearing below the code. Some code can also be edited directly on the page, so you can change it and run it again.

Some examples are **wrong on purpose**, which is noted next to the code. Press Run, and you'll see how the compiler complains. The wording of error messages changes as Rust is updated, so the main text only explains "what's wrong, and why", and doesn't copy the messages word for word.

## If You Get Stuck, Ask the AI Tutor

When you run into a passage you don't understand, want more practice, or can't get a program to run, you can ask an AI for help. I've written instructions for the AI that ask it to answer at your current level, rather than throwing things at you that you haven't learned yet.

It's easy to use: press the **AI tutor** button at the top right of the page, choose the kind of help you need, and paste the copied text into the AI you usually use. The details are on the next page, "[AI Tutor](ai-tutor.md)".

I strongly recommend using a good AI model! A free one might not even bother to read what I've prepared.

## If You Want to Hand the Whole Tutorial to an AI

I only realized later that many readers might hand the entire tutorial to an AI instead of reading it themselves. If you (or your AI) have made it this far, here are my thoughts:

1. This is indeed one way to read this tutorial. I just didn't expect so many people to do it.
2. Even so, the main text exists for a reason; otherwise, I wouldn't have written it. If you only ask an AI when you meet code you don't understand, you may end up able to read programs but unable to write them. Then again, readers like that were part of my intended audience from the beginning.
3. The value of the main text is that it lets you build a comprehensive understanding of Rust's features, step by step.
4. Even if you usually rely on AI, you can come back to the main text whenever you need it.
5. You don't have to go to GitHub and `git clone` my project. The archive on the "[AI Tutor](ai-tutor.md)" page already contains everything, as plain text, which is friendlier to an AI than web pages.
6. There may not be all that many true "complete beginners" these days, so many people will want to skip Chapter 1. That may work, but if you find that you haven't quite grasped the most basic concepts, going back to read it really doesn't take much time.
7. Pay special attention to the first half of the chapter on async. Its essence lies in practicing reading code, and that's just as true when you read it with an AI. I especially recommend a book here: [*Asynchronous Programming in Rust*](https://www.packtpub.com/en-us/product/asynchronous-programming-in-rust-9781805126621). I wrote this tutorial's async chapter in my own way, after consulting that book.

## Other Versions

This tutorial also comes as a PDF:

> PDF version: [https://andyshiue.github.io/learning-rust-from-zero/en/book.pdf](https://andyshiue.github.io/learning-rust-from-zero/en/book.pdf)

However, you can't run programs in the PDF, and I may not maintain it in the long run, so I still recommend reading the web version:

> Web version: [https://andyshiue.github.io/learning-rust-from-zero/en/](https://andyshiue.github.io/learning-rust-from-zero/en/)

That's about it for now......

Apart from the outline, the first draft of this tutorial was written by AI and revised by humans:

- Models: Claude 4.5 ~ 5.6 / GPT-5.5 ~ 6.3
- Harnesses: OpenClaw / Claude Code / ChatGPT (Codex)
