---
title: "Handles and requests in libuv"
publishedAt: "2026-12-11"
tags: ["Node.js", "libuv", "Event Loop"]
description: "libuv splits its work into handles and requests by lifetime, not by kind of I/O. A review of that split, and of when a Node.js process exits."
---

# Handles and requests in libuv

When does a Node.js process exit?

---

## What libuv does

The event loop in Node.js is libuv

- It wraps epoll, kqueue and IOCP, and waits for I/O to become ready
- What the OS cannot wait on (files, DNS) runs on a thread pool, and the result is handed back to the loop
- It keeps what it waits on and what it was asked to do in two kinds of struct: handles and requests

---

## The split is lifetime

- **handle**: a long-lived source of events. It stays until closed, and its callback can fire many times
- **request**: one operation. Its callback fires once and it is gone

It is not "network is a request, a socket is a handle". The split is how long the thing lives, not which kind of I/O it is

---

## Handles

- `uv_tcp_t` `uv_udp_t` `uv_pipe_t` `uv_tty_t`: sockets and pipes
- `uv_timer_t`: `setTimeout` / `setInterval`
- `uv_signal_t`: `process.on("SIGINT")`
- `uv_process_t`: child processes
- `uv_fs_event_t`: `fs.watch`
- `uv_async_t`: waking the loop from another thread

Not only sockets. A timer is a handle too

---

## Requests

Those that run on a handle

- `uv_connect_t` `uv_write_t` `uv_shutdown_t`

Those that stand alone

- `uv_fs_t`: `fs.readFile` and every other file operation
- `uv_getaddrinfo_t`: `dns.lookup`
- `uv_work_t`: any job sent to the thread pool

---

## The network uses both

- The socket itself is a handle
- A connect or a write on it finishes once, so it is a request
- A read has no request. `uv_read_start` makes the handle active, and the callback fires each time data arrives

Reading is "who knows when, or how many times", which is a handle's job

---

## Why files are requests only

- A regular file cannot be waited on with epoll. It always reports "readable"
- So libuv makes the blocking syscall on a thread pool and tells the loop when it is done
- Nothing stays around to be waited on, so there is no reason for a handle

The exception is `uv_fs_event_t`. Watching for changes goes on, so it is a handle

---

## What one fetch does

```js
await fetch("https://example.com/");
```

1. `uv_getaddrinfo_t` resolves the name (thread pool)
2. A `uv_tcp_t` is created and `uv_connect_t` connects it
3. `uv_write_t` sends the request
4. `uv_read_start` waits for the response

A fetch is not one request. It is one handle and several requests

---

## When the loop is alive

`uv_run` keeps going only while one of these holds

- there is an active and ref'd handle
- there is an active request
- there is a handle in the middle of closing

When none holds, `uv_run` returns and Node.js emits `beforeExit`. If that schedules nothing new, `exit` follows

---

## Existing is not enough

- **active**: it has been started, with `uv_timer_start`, `uv_listen`, `uv_read_start` and so on. A handle that was only initialised does not count
- **ref'd**: it is counted among what keeps the loop alive. After `unref()` it is not, even while active

```js
const timer = setInterval(() => {}, 1000);
timer.unref();
// exits straight away
```

---

## unref in practice

After a fetch, the keep-alive connection stays in the pool. The process exits anyway

- undici calls `unref()` on a socket once no request is waiting on it
- It calls `ref()` again when the next request comes

The socket is still open. It has only left the count that keeps the loop alive

---

## What libuv cannot see

The Promise and `process.nextTick` queues belong to V8 and Node.js

```js
await new Promise(() => {});
// nothing is being waited on, so it exits (exit code 13)
```

- A pending Promise is neither a handle nor a request
- With nothing left to settle it (a timer, a socket), the loop is empty and ends

---

## Summary

- A handle is a long-lived source of events, a request is one operation
- The network uses both. Files are requests, almost entirely
- What keeps a process alive is an active, ref'd handle or an active request
- `unref()` says "open, but do not wait for me"
- A Promise alone does not keep a process alive

---

## Links

- [Design overview - libuv documentation](https://docs.libuv.org/en/v1.x/design.html)
- [uv_handle_t - libuv documentation](https://docs.libuv.org/en/v1.x/handle.html)
- [uv_req_t - libuv documentation](https://docs.libuv.org/en/v1.x/request.html)
- [The Node.js Event Loop](https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick)
