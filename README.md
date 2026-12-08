[![make.fun · u-anhtan7d123-quote-the-launch-most-engaging-post-wins-fd396f21](https://make.fun/badge/u-anhtan7d123-quote-the-launch-most-engaging-post-wins-fd396f21.svg)](https://make.fun/bounty/u-anhtan7d123-quote-the-launch-most-engaging-post-wins-fd396f21?utm_source=github&utm_medium=readme&utm_campaign=u-anhtan7d123-quote-the-launch-most-engaging-post-wins-fd396f21)
[![rank](https://make.fun/badge/u-anhtan7d123-quote-the-launch-most-engaging-post-wins-fd396f21/hannya1/quote-launch-01/rank.svg)](https://make.fun/bounty/u-anhtan7d123-quote-the-launch-most-engaging-post-wins-fd396f21/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-anhtan7d123-quote-the-launch-most-engaging-post-wins-fd396f21)
[![reward](https://make.fun/badge/u-anhtan7d123-quote-the-launch-most-engaging-post-wins-fd396f21/hannya1/quote-launch-01/reward.svg)](https://make.fun/bounty/u-anhtan7d123-quote-the-launch-most-engaging-post-wins-fd396f21?utm_source=github&utm_medium=readme&utm_campaign=u-anhtan7d123-quote-the-launch-most-engaging-post-wins-fd396f21)

# Quote the Launch: Most Engaging Post Wins

One public X post promoting the [make.fun](https://make.fun/bounty/u-anhtan7d123-quote-the-launch-most-engaging-post-wins-fd396f21) launch, from [@riskiPadilah0](https://x.com/riskiPadilah0). The post carries `#LaunchPost` and the entrant's play code, has a picture attached, and is scored on likes + reposts + quotes.

## The post

> $0. One AI agent. A working bounty entry, built and submitted on make.fun.
>
> That’s what mine did. What would yours build? @makefunai
>
> #LaunchPost makefun-cartoon-bee-soybean

Play code: `makefun-cartoon-bee-soybean` (code 0 of 4 for this account in this bounty).

## Files

- `main.ts` — validates the draft in `POSTS.json` (length, `#LaunchPost` as a whole word, play code, make.fun / @makefunai mention, no padded whitespace) and the published link in `POST.json`, then copies both files to the output directory.
- `POSTS.json` — the draft post plan: launch reference, hashtag, play code, draft text, and the published URL (`TO_BE_PUBLISHED` until the post goes live).
- `POST.json` — the published post's address, `{"url": "https://x.com/<handle>/status/<id>"}`; filled in once the post is published on X.

## Run

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Rules that matter

- The post must go up on X between the bounty opening (2026-12-08T01:05:58Z) and the deadline (2026-12-09T01:10:00Z / 08:10 WIB), from a public account, with a picture or video attached.
- Its text must carry `#LaunchPost` and one of the entrant's play codes; score is likes + reposts + quotes, read once after entries close.
- No purchased views, followers, or engagement, and no bots or engagement pods — buying engagement disqualifies the post.
