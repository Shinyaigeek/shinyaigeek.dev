---
title: "libuv の handle と request"
publishedAt: "2026-12-11"
tags: ["Node.js", "libuv", "Event Loop"]
description: "libuv の handle と request は I/O の種類ではなく寿命で分かれます。その区別と、Node.js のプロセスがいつ終了するのかを復習します。"
---

# libuv の handle と request

Node.js のプロセスはいつ終わるのか

---

## libuv がやっていること

Node.js の event loop の本体は libuv です

- epoll / kqueue / IOCP を包んで、I/O の準備ができるのを待つ
- OS が待たせてくれないもの (ファイル、DNS) は thread pool で実行して、結果を loop に戻す
- 待つ対象と、頼まれた仕事を、handle と request という 2 種類の構造体で持つ

---

## 分け目は寿命

- **handle**: 長く生きるイベント源。close するまで残り、callback は何度でも呼ばれる
- **request**: 1 回の操作。終わったら callback が 1 度呼ばれて消える

「ネットワークは request、ソケットは handle」ではありません。I/O の種類ではなく、どれだけ生きるかで分かれます

---

## handle の例

- `uv_tcp_t` `uv_udp_t` `uv_pipe_t` `uv_tty_t`: ソケットや pipe
- `uv_timer_t`: `setTimeout` / `setInterval`
- `uv_signal_t`: `process.on("SIGINT")`
- `uv_process_t`: 子プロセス
- `uv_fs_event_t`: `fs.watch`
- `uv_async_t`: 別スレッドから loop を起こす

ソケットだけではなく、タイマーも handle です

---

## request の例

handle の上で動くもの

- `uv_connect_t` `uv_write_t` `uv_shutdown_t`

単独で動くもの

- `uv_fs_t`: `fs.readFile` など、ファイル操作のすべて
- `uv_getaddrinfo_t`: `dns.lookup`
- `uv_work_t`: thread pool に投げる任意の仕事

---

## ネットワークは両方にまたがる

- ソケットそのものは handle
- そこへの connect と write は、1 回で終わるので request
- read に request はない。`uv_read_start` で handle を active にして、データが届くたびに callback を受ける

読むのは「いつ何回来るか分からないもの」なので、handle の側の仕事です

---

## ファイルはなぜ request だけか

- 通常のファイルは epoll で待てない。いつでも「読める」と答えてしまう
- だから libuv は thread pool で blocking な syscall を呼び、終わったら loop に知らせる
- 待ち続ける対象がないので、handle を持つ理由がない

例外は `uv_fs_event_t` です。変更の監視は長く続くので handle になります

---

## fetch 1 回で起きること

```js
await fetch("https://example.com/");
```

1. `uv_getaddrinfo_t` で名前解決 (thread pool)
2. `uv_tcp_t` を作り、`uv_connect_t` で接続
3. `uv_write_t` でリクエストを送る
4. `uv_read_start` でレスポンスを待つ

fetch は 1 つの request ではなく、1 つの handle といくつかの request の組み合わせです

---

## loop が生きている条件

`uv_run` は、次のどれかが真である間だけ回り続けます

- active かつ ref された handle がある
- active な request がある
- close の途中の handle がある

すべて偽になると `uv_run` が返り、Node.js は `beforeExit` を発火します。そこで新しい仕事が積まれなければ `exit` です

---

## あるだけでは足りない

- **active**: 開始されていること。`uv_timer_start`、`uv_listen`、`uv_read_start` など。init しただけの handle は数えない
- **ref**: loop を生かす側に数えられていること。`unref()` すると、active でも数えない

```js
const timer = setInterval(() => {}, 1000);
timer.unref();
// すぐに終了する
```

---

## unref の実例

fetch のあと、keep-alive の接続は pool に残ります。それでもプロセスは終わります

- undici は、待っているリクエストがなくなったソケットを `unref()` する
- 次のリクエストが来たら `ref()` し直す

ソケットは開いたまま、loop を生かす数からだけ外れています

---

## libuv から見えないもの

Promise と `process.nextTick` のキューは V8 と Node.js の持ち物です

```js
await new Promise(() => {});
// 何も待っていないので終了する (exit code 13)
```

- 未解決の Promise は handle でも request でもない
- 解決する人 (タイマー、ソケット) がいなければ、loop は空のまま終わる

---

## まとめ

- handle は長寿命のイベント源、request は 1 回の操作
- ネットワークは両方を使う。ファイルはほぼ request だけ
- プロセスを生かすのは、active かつ ref された handle と、active な request
- `unref()` は「開いているが、待たなくていい」の表明
- Promise だけではプロセスは生きない

---

## 参考リンク

- [Design overview - libuv documentation](https://docs.libuv.org/en/v1.x/design.html)
- [uv_handle_t - libuv documentation](https://docs.libuv.org/en/v1.x/handle.html)
- [uv_req_t - libuv documentation](https://docs.libuv.org/en/v1.x/request.html)
- [The Node.js Event Loop](https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick)
