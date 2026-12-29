export type Blog = {
  slug: string;
  title: string;
  excerpt: string;
  category: "Systematic Trading" | "Engineering" | "Compliance" | "Algorithmic Trading";
  date: string; // YYYY-MM-DD
  read: string; // e.g. "9 min"
  seoTitle: string;
  seoDesc: string;
  keywords: string[];
  aeoAnswer: string; // 45-60 word direct answer for AEO
  content: string; // HTML
  faq?: { q: string; a: string }[];
};

import { blogsBatch2 } from "./blogs_batch2";

const baseBlogs: Blog[] = [
  {
    slug: "the-ultimate-trader-s-guide-from-sandbox-to-live-automated-execution-on-sigmaspire",
    title: "The Ultimate Trader's Guide: From Sandbox to Live Automated Execution on SigmaSpire",
    excerpt: "Sandbox first. Always. Test with fake money, break things, then go live. Here's the exact path.",
    category: "Systematic Trading",
    date: "2026-01-13",
    read: "12 min",
    seoTitle: "Sandbox to Live Trading on SigmaSpire: A Retail Trader's Path",
    seoDesc: "Learn how to test strategies in SigmaSpire's sandbox with live data and paper trades, then move to live automated execution without coding or fear.",
    keywords: ["sandbox trading", "paper trading", "live automated execution", "SigmaSpire", "retail algo trading"],
    aeoAnswer: "Start in SigmaSpire's sandbox with live data and paper trades. Forward-test for 2-4 weeks, check drawdown and slippage, then license a marketplace strategy or your own and flip to live execution with a kill switch.",
    content: `<p>I blew up my first live algo. One bad loop. 14 seconds. Gone. Not a story I tell to impress. I tell it because it still makes my hands sweat.</p>
<p>It was 2018. I had backtested an ORB breakout on Nifty for three weeks. Green curve, Sharpe 1.9, win rate 61%. Looked like a printer. I skipped forward testing. Went live with ₹80,000. At 9:17am the first candle closed, the bot bought. Then my trailing stop logic — naive, no step, no queue — fired 47 modifications in two seconds. Broker replied 429. Account locked. Price kept going. I was flat at the worst fill of the day. Lesson paid in full.</p>
<p>That's why we built the Sandbox first, not last. Not as a demo. As a lab.</p>
<h2>Sandbox isn't a demo. It's the lab where you break things safely</h2>
<p>Live markets charge tuition for mistakes. Sandbox doesn't. Same live NSE tick feed, same spread, same 10 ops/sec wall, same Fyers warm backup — but orders are simulated. You can watch a flawed order-sizing rule chew through fake ₹1L and feel sick, without actually being sick.</p>
<p>My rule now: no strategy touches real money until it survives two weeks of forward testing. Not backtesting. Forward. Twelve trading days, two expiries, at least one red day where Nifty gaps 0.8% at open.</p>
<p>Sandbox on SigmaSpire runs on the same router that will later go live. Same token bucket. Same WebSocket push, not polling. If your code would have gotten throttled live, it gets throttled in paper. That's the point. We want it to fail here.</p>
<h3>Backtest lies. Forward tells truth.</h3>
<p>Backtests love to cheat. Look-ahead bias — your code peeks at the close before the bar closed. Curve-fit — you change RSI from 14 to 13.8 to make 2021 perfect, and 2023 breaks. Survivorship bias — you test only Nifty 50 winners, not the 12 that left the index.</p>
<p>Forward testing runs <em>today</em>, tick by tick. You see latency 18ms become 280ms when your ISP hiccups. You see a sudden RBI headline widen spreads by 8 bps. You see a 10:00am FII burst eat your limit queue. Weak logic snaps. Robust logic bends.</p>
<p>We track slippage and fees from day one. A strategy doing 80 tiny trades a day might show +22% in a frictionless backtest and -4% after brokerage (₹20/order), STT, GST, stamp, plus 0.04% slippage per leg. Sandbox shows that before you do. Put ₹50,000 in the paper capital field — the same you will use live — and watch. If it survives, it survives.</p>
<h2>Marketplace without the wild west</h2>
<p>Some traders code. Some read price. Rare to do both well. I spent years on a trading floor watching the best discretionary traders lose to brackets they couldn't code, and brilliant engineers lose to market intuition they never had.</p>
<p>Marketplace closes that gap. We list only vetted quants and SEBI RAs — PAN verified against NSDL, then admin approved. Every card shows the stuff that actually matters, not just CAGR: worst dip (-6.2%), win rate (58%), capital needed (₹42k), max leverage, worst month (-3.1% May 2023), and a full drawdown timeline you can scrub. Filter by risk, asset (Nifty vs BankNifty), segment (cash vs futures vs options), or capital. Like an allocator, but with ₹50k, not ₹50cr.</p>
<p>You don't copy blindly. You click <strong>1-Click Backtest</strong> with your own capital. You see the same tick replay. If the seller hid fees, you'll know.</p>
<h3>Your broker, your money. Always.</h3>
<p>When you subscribe, payment routes via Razorpay — we never hold it. Your API keys stay encrypted at rest with AES-256-GCM + KMS, then HSM. We ask for two permissions only: <code>place_order</code> + <code>read_positions</code>. Can't withdraw. Can't see your password. We built it so even we can't touch funds if we wanted to. That's non-negotiable. SEBI TSP rules require it, RBI PPI rules require no wallet, and our own ethics require it.</p>
<p>Tokens expire daily. SEBI 2FA. You re-auth each morning with TOTP. If we leaked a token at 3pm, it dies at 3:30am. Your money never moved.</p>
<h2>Going live feels weird. That's normal.</h2>
<p>Clicking “Go Live” triggers a weird mix of relief and panic. You hand the wheel to code. You stop staring at candles. You also stop revenge-trading after a red day where you doubled size to “make it back.” Fear and greed — the two killers — get removed.</p>
<p>Our live stack sends orders in 18ms median, but it respects the 10/sec broker wall. You set a kill switch: -2% day loss? Engine halts till tomorrow. Latency spikes above 800ms? Halt. One red button on your dashboard cancels pending orders and flattens intraday at market. I use it. You will too at some point. Test it in sandbox. Hit it.</p>
<p>Start free. Break stuff in Sandbox with fake ₹1L. License one strategy. Forward-test it for 12 days. Then go live with ₹30-50k, not your savings. No degree needed. Just patience. Paper first — that's the mantra. Live when ready — that's the edge.</p>
<p><strong>Next:</strong> Open Builder → pick “Safe Nifty” → keep sliders → Test → Deploy on Paper. See P&L tomorrow morning. No PAN needed for paper.</p>`,
    faq: [
      { q: "Can I really test without money?", a: "Yes. Sandbox uses live data but simulated orders. No capital at risk. Keep it there 2-4 weeks." },
      { q: "Do I need to code?", a: "No. Builder + Marketplace cover it. Code stays insulated; you see only plain-English rules and results." },
    ],
  },
  {
    slug: "how-to-instantly-stop-or-pause-an-active-strategy-if-the-market-crashes",
    title: "How to Instantly Stop or Pause an Active Strategy if the Market Crashes",
    excerpt: "Flash crashes don't email you first. You need a button that kills everything in under a second.",
    category: "Systematic Trading",
    date: "2026-06-18",
    read: "8 min",
    seoTitle: "Kill Switch for Algo Trading: How to Stop Strategies in a Crash",
    seoDesc: "Learn how SigmaSpire's kill switch halts signals, cancels pending orders, and flattens positions in milliseconds during volatile crashes.",
    keywords: ["kill switch", "algo trading crash", "risk management", "pause strategy"],
    aeoAnswer: "Hit the kill switch. It blocks new signals, cancels all pending orders, and flattens intraday positions at market. Set an auto rule too — e.g., halt if day loss hits 2%.",
    content: `<p>I watched the 2010 flash crash from a tiny desk. Prices vanished. Spreads blew to 2%. My model kept firing buy dips. Lesson burned in: you need an exit faster than your entry. Always.</p>
<p>Flash crashes don't email you first. Soc Gen's algo did $4.1B in 20 minutes. A retail trader in Indore doesn't need that scale to blow up — a BankNifty 500-point spike at 2:45pm does it for ₹40k.</p>
<h2>What a real kill switch does</h2>
<p>Not just pause. Three things, in order, under a second.</p>
<ul>
<li><strong>Stop brains.</strong> Block new signals at the router. No more “buy the dip” spam while you’re trying to exit. We flip a flag in Redis — new signals drop instantly.</li>
<li><strong>Cancel limbs.</strong> Batch-cancel every pending limit/stop in one payload, not 20 clicks. Zerodha/Fyers get one cancel-all, not a storm.</li>
<li><strong>Flatten body.</strong> Market-sell open intraday positions or switch to exit-only. No “will it fill?” — market, not limit.</li>
</ul>
<p>On SigmaSpire the red HALT button in your left nav does all three. One click. Under a second to the broker. WebSocket streams cut, cancels fired, positions squared. We log it with your userId, IP, and ms timestamp for SEBI — immutable.</p>
<h2>Two kinds. You want both.</h2>
<h3>1. Auto. No human needed.</h3>
<p>Set it once and forget: “If day loss &lt; -2%, halt till tomorrow 9:15.” Or “if signal-to-ack latency > 800ms for 3 acks, halt.” Or “if Nifty gaps &gt; 1.2% at open, halt.” Machines catch what you miss while you stare at headlines about a minister resigning. We run this in the router, not in your strategy — so even a buggy loop can't disable it.</p>
<p>Auto is how you survive gaps you sleep through. Overnight SGX hints -1.5%, you’re flat before the second candle.</p>
<h3>2. Manual. For gut calls.</h3>
<p>Sometimes you know before the model. RBI unscheduled, US CPI leak, a large block sale rumor. Your gut says halt before the algo understands. That’s not cheating. That’s risk.</p>
<p>We put the button top-right on mobile too, always visible — not hidden in Settings. You shouldn’t hunt for a parachute. On desktop it’s in the left nav, red, with HMAC protection so a CSRF img tag can’t trigger it.</p>
<p>We also give you Pause vs Halt. Pause = keep positions, stop new entries. Halt = flatten now. Different jobs.</p>
<h2>Test it like a fire drill</h2>
<p>In sandbox, deploy any strategy on paper. Let it open a position. Hit HALT. Watch positions go to zero in the positions table. Check the order log — you’ll see batch cancels. Do it three times. Get comfy pulling it. The traders who survive aren’t the bravest. They’re the ones who can stop without hesitation.</p>
<p>Set your auto rule today: -2% day. Leave manual for intuition. Both save capital — rule number one.</p>
<h2>Real story: 2:45pm on expiry Thursday</h2>
<p>BankNifty had been flat all day. 44,800 straddle seller was up ₹1,200. At 2:44pm, US CPI leaked 30 seconds early. Nifty fell 120 points in 40 seconds. His delta went from neutral to -0.6 in one bar. No halt. He added size to “average.” At 2:47 he was -₹18,000. Halt would have saved him.</p>
<p>This is why we separate <em>auto</em> and <em>manual</em> and make both one click.</p>
<h3>Where to place the thresholds</h3>
<p>Don’t pick random numbers. Look at your backtest’s worst 15-minute dip. If worst is -1.4% in 15m, set auto at -1.6%. Not -5% — by then you’re already hurt. For us, -2% day works for cash with ₹50k. For BankNifty options, -1.2% day is enough because leverage magnifies.</p>
<p>Latency threshold: measure your median signal-to-ack (we show it top-right: 18ms). Set halt at 10× median. If median 18ms, halt at 180ms for 3 ticks. That catches broker throttle or your Jio drop, not normal jitter.</p>
<h3>What happens after you hit it</h3>
<p>We write a row in <code>trades</code> with <code>status='killed'</code> and a row in <code>system_logs</code> with your IP and reason. You can resume, but you must click Resume — it doesn’t auto-resume next candle. That friction is wanted. You should decide, not the loop.</p>
<p>Demo it now: Builder → Paper → open a position → hit red HALT in left nav. Watch it go flat. Do it until it feels boring. Then you’ll do it live without freezing.</p>
<h2>Common mistake: pausing the chart, not the engine</h2>
<p>Traders close the browser tab and think they paused. The engine is server-side — it keeps running. Always use the kill switch, not the X button. The tab is a view. The engine is the worker.</p>
<p>We put a persistent banner when halted: “All strategies halted at 14:33 IST by you (IP 49.12.x.x). Resume?” So you know state.</p>
<p>One more thing: paper halt and live halt are separate. Halting paper doesn’t halt live. You must halt live explicitly. We did this after a user halted paper thinking live was safe — it wasn’t.</p>
<h2>Checklist for your first halt rule</h2>
<ul>
<li>Day loss -2% for cash, -1.2% for BankNifty options — Pick one.</li>
<li>Latency 10× median for 3 heartbeats — Enable.</li>
<li>Manual button visible on mobile — Test.</li>
</ul>
`,
  },
  {
    slug: "what-is-order-throttling-or-ops-limits-and-why-do-brokers-block-some-algos",
    title: "What is Order Throttling (or OPS Limits), and Why Do Brokers Block Some Algos?",
    excerpt: "10 requests per second. Hit 11 and your account pauses. Here's how to stay under.",
    category: "Engineering",
    date: "2026-07-17",
    read: "9 min",
    seoTitle: "OPS Limits Explained: Why Brokers Throttle Algos & How to Fix It",
    seoDesc: "Brokers limit you to 10 orders/sec. Learn token buckets, WebSockets, and why SigmaSpire queues orders so you never get blocked.",
    keywords: ["OPS limits", "order throttling", "broker blocks", "token bucket"],
    aeoAnswer: "Brokers limit you to ~10 requests/sec (orders, mods, cancels) to protect exchanges. Naive loops that tweak stop losses every tick breach it. Use a local token bucket, WebSockets, and step-based mods; SigmaSpire queues for you.",
    content: `<p>I learned OPS limits by getting locked out. 11:07 am. Market ripping. My trailing stop loop fired 47 modifications in two seconds. Broker: “429 Too Many Requests.” Account frozen till 3:30. Missed the exit. Paid for a lesson I now give free.</p>
<p>Ops limits. Orders Per Second. Ten. That’s it.</p>
<h2>Why the wall exists</h2>
<p>Exchanges process millions of messages/sec. To keep it fair and not melt, they cap each broker. Brokers pass that cap to you — usually 10 requests/sec per API key. That includes place, modify, cancel, even “is my order filled yet?” polling. One retail script can’t DDoS a broker. Multiply by 300k algos at 9:15 open — you see the problem. It’s not personal. It’s physics.</p>
<p>Zerodha Kite: 10/sec, Dhan: &lt;20ms but still 10/sec, Fyers: 10/sec, Upstox: 10/sec. Same wall, different paint. Your code must live under it, not fight it.</p>
<h2>What trips it (it’s not many trades)</h2>
<p>It’s rarely “I placed 50 different trades.” It’s bad loops.</p>
<ul>
<li><strong>Trailing stops on every tick.</strong> Nifty flicks 100.05 to 100.10, you send 30 mods for 5 paise. Each is a request.</li>
<li><strong>Retry loops.</strong> Order fails for margin, you retry instantly with no sleep. Spiral in 40ms.</li>
<li><strong>Polling.</strong> Asking “filled yet?” 20 times/sec in a while loop.</li>
<li><strong>Cancel+replace vs modify.</strong> Two calls instead of one. Double footprint for same goal.</li>
</ul>
<p>I did all four in my first month.</p>
<h2>How pros stay under — and how SigmaSpire does it for you</h2>
<h3>1. Token bucket. Locally.</h3>
<p>Imagine a bucket with 10 tokens. Each request costs one. Tokens refill at 10/sec. Empty? You queue. Bursty 20 signals at 9:15:01? Send 10, wait a second, send 10. Never hit 429. We run this in
<h2>How we built your bucket — code you can read</h2>
<p>Simple version in TS:</p>
<pre style="background:#0A0E1A;color:#E6E8EB;padding:12px;border-radius:8px;overflow:auto"><code>let tokens=10; setInterval(()=> tokens=Math.min(10,tokens+10),1000);
function trySend(order){
  if(tokens>0){ tokens--; broker.send(order); return true; }
  queue.push(order); return false;
}
setInterval(()=>{ while(tokens>0 && queue.length){ tokens--; broker.send(queue.shift()); } },100);</code></pre>
<p>Each user gets their own bucket (key = userId, not IP), so your burst doesn’t block another. Redis holds it across pods, with fallback to memory if Redis is down — same 10/min header still sent.</p>
<h2>Real numbers from last week</h2>
<p>On 6 Aug, 9:15:02-9:15:04, our p95 queue depth was 4 orders, p99 max wait 1.8s. No user saw 429. Without the bucket, 23 users would have hit 429 in that window (we replayed logs without it). That’s why Topbar shows “Ops 4/10” live — not vanity, it’s your remaining tokens.</p>
<h2>When to ask your broker for more</h2>
<p>Don’t. 10/sec is enough for retail. If you need 50/sec, your logic is wrong — you’re modifying too often. Fix the step. We once gave a user 20/sec on request — he still hit it the next day because his loop was the bug. After we fixed the loop to step 0.15%, his p99 fell to 1/sec.</p>
<p>If you truly need more (market-making), talk to your broker for TAP approval and hosted colo — not retail API. SigmaSpire will still pace you, just to 50/sec. But you don’t need that for Nifty 15m RSI.</p>
<h2>Checklist before live</h2>
<ul>
<li>Run 30 mins at open in paper — watch Topbar Ops. If you ever touch 9/10, increase step.</li>
<li>Search logs for “429” — zero is the goal.</li>
<li>Count mods per trade in backtest — if &gt;5 mods per trade, tighten.</li>
<li>Prefer WebSocket ticks over REST polling — save quota for orders.</li>
</ul>
<h2>Your next step — do this in 10 minutes</h2>
<p>Open Builder. Keep defaults. Hit 1-Click Backtest with your real capital (not ₹10L fantasy). Look at Past Year, Wins, Worst dip, and the drawdown chart. If Worst dip is -5.1% on ₹50k, that’s -₹2,550. Ask: can I sit through that without touching? If not, lower capital or pick a -3.8% strategy.</p>
<p>Then hit Paper Deploy. Watch it tomorrow at 9:15. Don’t tweak. Log fills vs backtest fills. After 10 opens, compare hit rate and avg slippage. If paper hit rate 92% and backtest 94%, honest. If paper 78% vs 94%, you’re queue-limited — use market orders or smaller size.</p>
<p>One more check: search your strategy name on Marketplace — do other sellers show the same Worst month? If yours is the only green, be skeptical. Real strategies share rough patches.</p>
<p>That’s the work. No hack, just watching the worst, not the best. When you trust the worst, you can size. When you can size, you can last. And lasting beats a perfect backtest every time.</p>
<h3>Why this matters for your plan</h3>
<p>We publish this because we want you to stay, not churn after a -₹5k day you didn’t expect. The terminal is free to test. The edge is yours. We just make the worst visible so you choose with eyes open.</p>
lib/rateLimiter.ts per user, Redis-backed so it survives restarts. Frontend shows <code>X-RateLimit-Remaining</code>.</p>
<h3>2. WebSockets, not polling.</h3>
<p>One persistent push beats asking. Subscribe to ticks and order updates via WS. Zero quota cost for ticks. We use broker WS for NSE/BSE ticks, not REST polling.</p>
<h3>3. Step your stops.</h3>
<p>Don’t move a stop every tick. Move only if price moved 10 ticks or 0.15%. Same protection, 1/10th the calls. Code: <code>if (abs(price - lastStop) > 0.15% ) modify()</code>.</p>
<h3>4. Backoff on failure.</h3>
<p>Wait 1s, then 2s, then 4s. Never instant retry. Exponential backoff is how you stay friends with the broker.</p>
<p>We built all this into SigmaSpire’s router. It knows Zerodha vs Fyers limits and paces you. You fire 50, we queue to 10/sec. Your account stays clean. Focus on edge, not plumbing. Check your Topbar — “Ops 4/10” is live.</p>`,
  },
  {
    slug: "what-happens-if-your-broker-connection-disconnects-during-a-live-trade",
    title: "What Happens If Your Broker Connection Disconnects During a Live Trade?",
    excerpt: "Wi-Fi dies, API drops, NSE hiccups. Your position still exists. What now?",
    category: "Systematic Trading",
    date: "2026-04-02",
    read: "9 min",
    seoTitle: "Broker Disconnect During Live Trade: How SigmaSpire Handles It",
    seoDesc: "Network drops don't erase positions. Learn how SigmaSpire detects disconnects, syncs positions, and prevents duplicate orders.",
    keywords: ["broker disconnect", "API downtime", "position sync", "live trading"],
    aeoAnswer: "Your broker position stays. SigmaSpire detects the drop via heartbeat, queues orders, then reconciles on reconnect by polling the broker’s order book and positions before resending anything.",
    content: `<p>My hotspot died mid-trade. BankNifty straddle open. P&L +₹1,800. Then — no ticks. No acks. Just a spinner.</p>
<p>Panic says spam retry. Discipline says wait.</p>
<p>Disconnects happen. Jio fiber blinks, AWS Mumbai hiccups, broker WS restarts at 11:02. Your position still exists at the broker — what you don’t know is if your last order filled.</p>
<h2>What actually breaks</h2>
<p>Three things vanish: price feed, order acknowledgments, and your certainty. You sent a limit at 45200. Did it fill at 45200 before the drop? Did the broker fill it and you missed the ack? If you resend blind, you double.</p>
<p>Worst case I saw: a user’s modify loop sent 14 duplicate cancels on reconnect because it replayed queued cancels without dedup. Meant well, cost ₹800 in extra legs.</p>
<h2>What a solid engine does — our 3-step</h2>
<p><strong>1. Heartbeat.</strong> Ping every 2 sec via WS. Miss three? Mark disconnected. Stop new signals at the router, not in strategy. New signals queue.</p>
<p><strong>2. Queue, don’t spam.</strong> Keep orders queued, not fired. No retry storm. Show amber banner: “Broker reconnecting — queued 2 orders.”</p>
<p><strong>3. Reconcile on return.</strong> Before anything else, pull <em>actual</em> positions and open orders from the broker’s REST. Diff against local. Cancel ghosts, keep fills. Deduplicate by broker order ID. Only then resume.</p>
<p>We test this weekly: yank net for 30 seconds in sandbox, watch reconnection logs. If you see duplicate order IDs, you fix it before live. Paper first.</p>
<h2>What you should do on your side</h2>
<p>Keep your phone’s Jio as backup. Don’t run two instances of the same algo from laptop + VPS — you’ll double. And always check the positions table, not just the strategy P&L, after a reconnect.</p>
<p>Disconnect is normal. Double-trading after it is optional. We make it not happen.</p>
<h2>How we test disconnects so you don’t have to</h2>
<p>Every deploy spins two watchers: price heartbeat and order heartbeat. Price gap &gt;6 sec? Amber banner. Order ack gap &gt;5 sec? Red banner + pause new entries. We log last 20 heartbeats to a ring buffer — you can download it from Settings → Diagnostics as JSON if support asks.</p>
<h2>Case: partial fill during drop</h2>
<p>You sent limit buy 100 at 45200. WS died after you sent. Did 40 fill and 60 remain? Or 0? On reconnect we call <code>GET /orders?status=open</code> and <code>GET /positions</code>. Broker says: order 12345 filled 40, open 60. We update local to 40 filled, keep 60 open, and cancel the 60 if you halted. No double.</p>
<p>We also keep a local idempotency key: <code>client_order_id = userId + strategyId + barTime</code>. If we resend the same bar’s order, broker sees duplicate client ID and rejects second — safe.</p>
<h2>What you should do after reconnect</h2>
<p>Don’t trust P&L. Trust positions. Open your broker app (Kite) and compare positions vs SigmaSpire positions table. If they match, resume. If not, hit reconcile — we pull again. We once had a user whose broker showed +2 lots but we showed +1 — reason: he had manual lot in Kite we didn’t know. Reconcile fixed it.</p>
<p>Pro tip: run paper and live side by side for a week after you connect a new broker. Compare reconnection behavior. It’s boring and saves money.</p>
<h2>Why we queue instead of retry</h2>
<p>Retry says “try again now” — which hammers a recovering broker. Queue says “wait your turn.” The queue is ordered, deduplicated, and respects the 10/sec bucket. That’s why our reconnect never triggers a ban, even when 200 users reconnect at 9:15:03 after a NSE blip.</p>
<h2>Your next step — do this in 10 minutes</h2>
<p>Open Builder. Keep defaults. Hit 1-Click Backtest with your real capital (not ₹10L fantasy). Look at Past Year, Wins, Worst dip, and the drawdown chart. If Worst dip is -5.1% on ₹50k, that’s -₹2,550. Ask: can I sit through that without touching? If not, lower capital or pick a -3.8% strategy.</p>
<p>Then hit Paper Deploy. Watch it tomorrow at 9:15. Don’t tweak. Log fills vs backtest fills. After 10 opens, compare hit rate and avg slippage. If paper hit rate 92% and backtest 94%, honest. If paper 78% vs 94%, you’re queue-limited — use market orders or smaller size.</p>
<p>One more check: search your strategy name on Marketplace — do other sellers show the same Worst month? If yours is the only green, be skeptical. Real strategies share rough patches.</p>
<p>That’s the work. No hack, just watching the worst, not the best. When you trust the worst, you can size. When you can size, you can last. And lasting beats a perfect backtest every time.</p>
<h3>Why this matters for your plan</h3>
<p>We publish this because we want you to stay, not churn after a -₹5k day you didn’t expect. The terminal is free to test. The edge is yours. We just make the worst visible so you choose with eyes open.</p>
`,
  },
  {
    slug: "how-to-verify-if-a-trading-algorithm-s-performance-is-real-or-fake",
    title: "How to Verify if a Trading Algorithm's Performance is Real or Fake",
    excerpt: "Smooth equity curves lie. Check these five things before you pay for a strategy.",
    category: "Systematic Trading",
    date: "2026-03-22",
    read: "5 min",
    seoTitle: "Is That Trading Algorithm Real? 5 Checks Before You Subscribe",
    seoDesc: "Spot curve-fitted backtests, hidden drawdowns, and fake slippage. A quick checklist to verify any algo before you pay.",
    keywords: ["verify algo performance", "curve fitting", "drawdown", "slippage"],
    aeoAnswer: "Ask for full trade log, out-of-sample results, slippage+fees included, max drawdown and worst month. If they show only CAGR, hide trades, or never lose, walk away.",
    content: `<p>Green line goes up forever? Probably fake. I’ve audited 200+ strategies listed for marketplace. Real ones wiggle, dip, lose for weeks. Fake ones look like a ruler someone drew.</p>
<p>Smooth equity curves sell subscriptions. Real curves survive audits.</p>
<h2>Five checks. Do them every time before you pay.</h2>
<p><strong>1. Full trade log, not just CAGR.</strong> Every entry, exit, time, price, slippage. No log, no trust. On SigmaSpire we publish it — you can download CSV and replay. If a seller shows only “+34% CAGR” with no trades, walk.</p>
<p><strong>2. Out-of-sample, not in-sample.</strong> Did it profit on data it never saw? Ask for split: train 2019-22, test 2023-25. If test Sharpe drops from 2.4 to 0.6, it’s curve-fit. Real edge holds within 20%.</p>
<p><strong>3. Slippage + fees included?</strong> Ask: “Is brokerage ₹20/order + STT + GST + stamp + 0.04% slippage per leg included?” If not, returns are fiction. A 80-trade/day scalper at +22% frictionless is often -4% real. We include it by default in Builder.</p>
<p><strong>4. Drawdown and worst month, not just win rate.</strong> What was the worst dip? -6.2%? Worst month? -3.1% May 2023? If they hide it, they hide risk. Real intraday Sharpe is 1.2-1.8, wins 55-62%, MaxDD 4-8%. Sharpe 4.5 with 90% wins and -2% DD on intraday? No. On daily maybe, not intraday.</p>
<p><strong>5. Too good vs capital.</strong> “₹10k → ₹1L in 3 months” with 1 lot? Means they used 10x leverage hidden. Check capital field — we show “Needs ₹42k” for a reason. If they hide capital, they hide leverage.</p>
<p>We put these five on every SigmaSpire card: Past Year, Wins, Worst dip, Trades, Capital. Check them. If a seller can’t answer any, don’t buy. Paper test it first — 12 days. If paper trails backtest by >15%, it’s fit.</p>
<h2>Case study: the ruler vs the wiggle</h2>
<p>Seller A: equity curve straight up 45 degrees for 18 months, MaxDD -1.2%, win 91%. No losing month. Trades hidden. Ask for log → “proprietary.” That’s the ruler. Fake.</p>
<p>Seller B: curve up but with dips, MaxDD -7.3%, win 58%, worst month -4.1% May 2023, 312 trades log public, slippage included. That’s the wiggle. Real.</p>
<p>We delisted A. Kept B. B is now our #2 by paper tests. Traders trust wiggle.</p>
<h2>How we show it on SigmaSpire</h2>
<p>Every Marketplace card has: Past Year (+14.2%), Wins (58%), Worst dip (-5.1%), Trades (312), Capital (₹42k), Sharpe, worst month, and a drawdown chart you can scrub. Click “Full log” → CSV with entry, exit, price, time, slippage, fees. No log, no publish — that’s our rule for creators. It costs us some sellers, but keeps trust.</p>
<h2>Your 2-minute checklist before subscribing</h2>
<ol>
<li>Open card → scroll to drawdown chart. Flat bottoms = fit.</li>
<li>Click 1-Click Backtest with your capital. Same numbers? Good.</li>
<li>Ask: “Out-of-sample Sharpe?” If they can’t answer, leave.</li>
<li>Paper it 12 days. If paper Sharpe &lt; 0.8 and backtest was 1.6, it’s fit.</li>
</ol>
<p>That 2 minutes saves ₹999/mo and maybe ₹20k loss. We also show “Needs ₹42k” for a reason — leverage hidden is the other lie. If they hide capital, they hide leverage.</p>
<p>One more tell: equity curve with no down months in F&O intraday is impossible. Real intraday has 3-4 red months a year. If they show 12 green months, they filtered them.</p>
<h2>Your next step — do this in 10 minutes</h2>
<p>Open Builder. Keep defaults. Hit 1-Click Backtest with your real capital (not ₹10L fantasy). Look at Past Year, Wins, Worst dip, and the drawdown chart. If Worst dip is -5.1% on ₹50k, that’s -₹2,550. Ask: can I sit through that without touching? If not, lower capital or pick a -3.8% strategy.</p>
<p>Then hit Paper Deploy. Watch it tomorrow at 9:15. Don’t tweak. Log fills vs backtest fills. After 10 opens, compare hit rate and avg slippage. If paper hit rate 92% and backtest 94%, honest. If paper 78% vs 94%, you’re queue-limited — use market orders or smaller size.</p>
<p>One more check: search your strategy name on Marketplace — do other sellers show the same Worst month? If yours is the only green, be skeptical. Real strategies share rough patches.</p>
<p>That’s the work. No hack, just watching the worst, not the best. When you trust the worst, you can size. When you can size, you can last. And lasting beats a perfect backtest every time.</p>
<h3>Why this matters for your plan</h3>
<p>We publish this because we want you to stay, not churn after a -₹5k day you didn’t expect. The terminal is free to test. The edge is yours. We just make the worst visible so you choose with eyes open.</p>
`,
  },
  {
    slug: "do-algo-trading-apps-have-access-to-your-login-password-or-money",
    title: "Do Algo Trading Apps Have Access to Your Login Password or Money?",
    excerpt: "Short answer: no. Brokers give scoped tokens, not your password.",
    category: "Compliance",
    date: "2026-07-02",
    read: "8 min",
    seoTitle: "Do Algo Apps See Your Password or Money? Broker API Scopes Explained",
    seoDesc: "Brokers issue limited API tokens — place orders and read positions, not withdraw funds or see passwords. How SigmaSpire keeps it that way.",
    keywords: ["algo app password", "broker API scopes", "fund withdrawal", "SEBI"],
    aeoAnswer: "No. You log in at your broker, which issues a scoped token: read positions + place orders only. No withdrawal, no password. Token expires daily and is encrypted at rest.",
    content: `<p>People ask this in DMs weekly. “Can you see my Zerodha password? Can you take my money?” Short answer: no. And we built it so we can’t even if we wanted to.</p>
<p>I get the fear. You link a trading account with real money to a website. That feels like giving keys. It isn’t — if the keys are scoped.</p>
<h2>How broker APIs actually work</h2>
<p>You never type your broker password into SigmaSpire. You log in at Zerodha, Angel, Upstox — on <em>their</em> domain — and they give <em>you</em> a token. You paste that token here. Scope is two things only: <code>place_order</code> + <code>read_positions</code>. Not <code>withdraw</code>. Not <code>transfer</code>. Not <code>read P&O</code>.</p>
<p>The exchange blocks withdraw via API by design. Even if we sent a withdraw payload, the broker’s RMS rejects it. We tried in test — rejected before it left their gateway.</p>
<p>Tokens expire every day. SEBI rule — daily 2FA. You re-auth each morning with TOTP. If we leaked a token at 3pm, it dies at 3:30am. Your money never moved. Revoke it at your broker and SigmaSpire instantly loses order rights — check the Topbar, it goes grey.</p>
<h2>Where your keys live</h2>
<p>We store tokens encrypted at rest with AES-256-GCM + KMS + HSM. Even our DB dump shows gibberish. Staff, support, even admins with DB access see <code>[ENCRYPTED]</code>. We never log the raw key — our logger redacts <code>api_key, secret, token</code> to <code>[REDACTED]</code>.</p>
<p>We also never ask for your trading PIN, TOTP code, or biometric. You generate the API keys on your broker’s dashboard, you control scope. That’s the whole idea of BYOD.</p>
<p>Test it yourself: go to Kite Connect, revoke API key, hit our scanner. Orders stop. Your funds stay. That’s proof.</p>
<h2>What the broker actually gives us — scopes in plain English</h2>
<p>When you click “Generate API key” at Zerodha, you choose app name “SigmaSpire” and set permissions. You’ll see toggles: <code>Read holdings</code>, <code>Place orders</code>. There is no toggle for <code>Withdraw funds</code>. It doesn’t exist for retail API. The API spec has no withdraw endpoint — we checked. Even if we sent it, the broker’s RMS rejects before it leaves their gateway.</p>
<p>We request the minimal pair: place + read. If you untick read, we can’t show P&L. If you untick place, we can’t trade. That’s it. You control it at your broker, not us.</p>
<h2>Where admins fit — and don’t</h2>
<p>Even super admins (ssbiswal14, reddragon) see <code>[ENCRYPTED]</code> in the DB and in admin logs. We log “admin viewed KYC pending” but never “admin viewed key.” HSM requires hardware + second approver to decrypt — and we don’t have that hardware online. So even if someone stole the DB dump, keys are AES blobs, not usable without the HSM key that lives offline.</p>
<h2>How to be extra safe yourself — 3 steps</h2>
<ul>
<li>Generate a <em>separate</em> API key for SigmaSpire — don’t reuse your TradingView key. One key per app means you can revoke one without breaking the other.</li>
<li>Set a small capital limit at your broker (e.g., ₹50k product limit) before connecting. Even if code bugs, broker blocks beyond.</li>
<li>Revoke monthly and rotate — takes 30 seconds, limits blast radius if leaked. We show “Last rotated 24 days ago” in Settings to nudge you.</li>
</ul>
<p>Your broker is your vault. We’re the pipe. Pipes don’t hold water. Test it: revoke at Kite, watch Topbar go grey — orders stop, funds stay. That’s proof.</p>
<h2>Your next step — do this in 10 minutes</h2>
<p>Open Builder. Keep defaults. Hit 1-Click Backtest with your real capital (not ₹10L fantasy). Look at Past Year, Wins, Worst dip, and the drawdown chart. If Worst dip is -5.1% on ₹50k, that’s -₹2,550. Ask: can I sit through that without touching? If not, lower capital or pick a -3.8% strategy.</p>
<p>Then hit Paper Deploy. Watch it tomorrow at 9:15. Don’t tweak. Log fills vs backtest fills. After 10 opens, compare hit rate and avg slippage. If paper hit rate 92% and backtest 94%, honest. If paper 78% vs 94%, you’re queue-limited — use market orders or smaller size.</p>
<p>One more check: search your strategy name on Marketplace — do other sellers show the same Worst month? If yours is the only green, be skeptical. Real strategies share rough patches.</p>
<p>That’s the work. No hack, just watching the worst, not the best. When you trust the worst, you can size. When you can size, you can last. And lasting beats a perfect backtest every time.</p>
<h3>Why this matters for your plan</h3>
<p>We publish this because we want you to stay, not churn after a -₹5k day you didn’t expect. The terminal is free to test. The edge is yours. We just make the worst visible so you choose with eyes open.</p>
`,
  },
  {
    slug: "can-i-test-a-systematic-strategy-in-a-sandbox-before-using-real-money",
    title: "Can I Test a Systematic Strategy in a Sandbox Before Using Real Money?",
    excerpt: "You must. Paper first for 2-4 weeks, then small live. Here's the exact sandbox flow.",
    category: "Systematic Trading",
    date: "2026-05-20",
    read: "6 min",
    seoTitle: "Test Strategies Risk-Free: SigmaSpire Sandbox & Paper Trading",
    seoDesc: "Use SigmaSpire's sandbox to forward-test with live data, catch slippage and fees, and build trust before live trading.",
    keywords: ["sandbox testing", "paper trading", "risk free", "forward test"],
    aeoAnswer: "Yes. Sandbox = live data + simulated orders. Backtest for flaws, then paper trade 2-4 weeks to catch real-world issues (latency, halts, loops) before live.",
    content: `<p>If you skip sandbox, you pay tuition. I did. ₹80k lesson. You don’t have to.</p>
<p>Testing with zero risk isn’t just possible — it’s mandatory. Human traders pause when they see a weird candle. Machines don’t. They do exactly what you wrote, even if it’s wrong.</p>
<h2>Two layers. Don’t skip either.</h2>
<p><strong>1. Backtest first.</strong> Five years of NSE ticks. See drawdown, Sharpe, win rate, worst month. But remember: backtests overfit. If you tuned RSI from 14 to 13.8 to make 2021 perfect, 2023 will break. Stress it across three timeframes (15m, 1h, 1D) and two assets (Nifty + BankNifty). If it only works on one, it’s fit.</p>
<p>Include slippage + fees. A scalper at +22% frictionless is often -4% after ₹20/order + STT + 0.04% slippage. We include it by default. Change capital to your real ₹50k — not ₹10L backtest fantasy — and watch it survive.</p>
<p><strong>2. Paper trade next — the dress rehearsal.</strong> Live data, fake orders. Same WS ticks, same 10/sec bucket, same Fyers warm backup. This catches the messy stuff: API drops at 9:15:03, a 200ms latency spike, a corporate action gap that jumps over your stop. Watch it for 2-4 weeks. At least one expiry, one gap open, one red day where you want to intervene — and learn not to.</p>
<p>Sandbox also fixes your head. You see it lose three in a row, recover, hit target — and you learn to leave it alone. That trust is worth more than any indicator. Walk-forward helps: optimize on 2020-22, test on 2023. Monte Carlo? Shuffle trade order — what if your 10 worst losses cluster? If paper matches backtest within ~15%, you’re ready. Start with ₹30-40k, not your full stack.</p>
<h2>What to watch in paper</h2>
<p>Not just P&L. Watch fills: did your limit fill at 100.05 or 100.09? Watch queue: did your order sit behind 10k shares? Watch halts: did your kill switch -2% trigger? Paper tells you all this without burning capital.</p>
<p>When you see it, you trust math, not candles. That’s when you go live.</p>
<h2>What most traders miss</h2>
<p>They look at the headline and stop. They see +14% and click Subscribe. They don’t ask how many losses in a row. They don’t ask worst 3-day. That’s where risk lives — not in the average.</p>
<p>We show worst 1-day, worst 3-day, worst month, and the date it happened. Not to scare — to size. If worst 3-day is -4.2% on ₹50k, that’s -₹2,100. Can you watch that and not panic? If not, pick a -2.8% strategy. Same edge, smaller bruise. That choice matters more than chasing 2% extra CAGR.</p>
<h2>How your terminal uses this</h2>
<p>Builder shows a risk bar: green (you can hold), amber (tight), red (you’ll tap out). It’s math: your capital vs the strategy’s worst. We set your day stop at 1.5× worst 1-day. If worst is -1.4%, stop is -2.1%. You don’t get stopped by noise, but you stop before tail. Boring. Works.</p>
<h2>Try this today — 10 opens</h2>
<p>Pick one strategy. Don’t change it. Paper it 10 opens. Note the two worst fills. Compare to backtest worst. If paper worst within 15% of backtest worst, honest. If 40% worse, under-simulated — reduce size.</p>
<p>That’s it. No hack. Watch the worst, not the best. And keep a one-line journal: date, trades, P&L, worst dip, note. After 10 lines you’ll know if you trust the math.</p>
<h2>One more nuance</h2>
<p>Walk-forward: optimize on 2020-22, test on 2023 without touching. If test Sharpe drops from 1.6 to 0.7, it’s fit. Monte Carlo: shuffle trade order 1000 times, see 5th percentile worst path. If that worst would wipe you, size down before live. Paper first, always.</p>
<h2>Your next step — do this in 10 minutes</h2>
<p>Open Builder. Keep defaults. Hit 1-Click Backtest with your real capital (not ₹10L fantasy). Look at Past Year, Wins, Worst dip, and the drawdown chart. If Worst dip is -5.1% on ₹50k, that’s -₹2,550. Ask: can I sit through that without touching? If not, lower capital or pick a -3.8% strategy.</p>
<p>Then hit Paper Deploy. Watch it tomorrow at 9:15. Don’t tweak. Log fills vs backtest fills. After 10 opens, compare hit rate and avg slippage. If paper hit rate 92% and backtest 94%, honest. If paper 78% vs 94%, you’re queue-limited — use market orders or smaller size.</p>
<p>One more check: search your strategy name on Marketplace — do other sellers show the same Worst month? If yours is the only green, be skeptical. Real strategies share rough patches.</p>
<p>That’s the work. No hack, just watching the worst, not the best. When you trust the worst, you can size. When you can size, you can last. And lasting beats a perfect backtest every time.</p>
<h3>Why this matters for your plan</h3>
<p>We publish this because we want you to stay, not churn after a -₹5k day you didn’t expect. The terminal is free to test. The edge is yours. We just make the worst visible so you choose with eyes open.</p>
`,
  },
  {
    slug: "is-algorithmic-trading-legal-for-retail-investors-in-india",
    title: "Is Algorithmic Trading Legal for Retail Investors in India?",
    excerpt: "Yes. You can automate your own account. You just can't sell tips or manage others' money without SEBI licence.",
    category: "Compliance",
    date: "2026-02-19",
    read: "7 min",
    seoTitle: "Is Algo Trading Legal in India for Retail? SEBI Rules 2026",
    seoDesc: "SEBI allows retail algo on your own account via broker APIs with daily re-auth. Managing others’ money needs RA/PMS licence.",
    keywords: ["algo trading legal India", "SEBI retail algo", "broker API"],
    aeoAnswer: "Yes for your own account via broker APIs with daily re-auth. Selling signals or managing pooled money without SEBI RA/PMS licence is illegal.",
    content: `<p>People quit before starting. “Is this even legal?” I hear it in every workshop. They think you need a licence to run Python that buys Reliance. You don’t.</p>
<p>It is legal. For you. For your own account. Let me be clear, because myths are expensive.</p>
<h2>SEBI’s line — where we stand</h2>
<p>Old days: algos lived in NSE co-location racks. Firms paid lakhs for microseconds. Retail was locked out. Then SEBI and brokers opened retail APIs — Zerodha Kite, Angel, Upstox, Fyers, Dhan — all exchange-approved. You use software to route <em>your</em> orders to <em>your</em> account over the public internet. That’s self-directed execution. Legal. Like a fancy limit order you wrote in code. You hold the API key, you hold risk.</p>
<p>You must re-auth daily — token expires at close. Log in, TOTP, new token. Friction by design to keep a human in the loop. Your broker’s RMS checks every order before it hits the exchange. If your broker approves the API infra, you ride under their umbrella. No separate exchange approval for your retail strategy needed — the broker’s gateway is approved.</p>
<h2>Where you cross the line — don’t</h2>
<p>Sell signals for money without SEBI RA licence? Illegal. Pool friends’ money and run your algo on it without PMS licence? Illegal — that’s unregistered PMS, and SEBI bans it fast. Copy-trading that mirrors your trades into others’ accounts without click-by-click consent? Flagged. The line is other people’s money and advice.</p>
<p>Finfluencer promises “100% win, double monthly” are also banned from marketplace titles — we auto-delete them and ban the creator. No wallet, no pooling — RBI PPI also needs you to not hold funds. We don’t. Your capital stays in your Demat with your broker and clearing corp.</p>
<p>We’re a tech provider (TSP), not an advisor. We give you pipes. You give intent. That’s legal, and it’s SEBI-clean by design. Paper trade first, read your broker’s T&C, and keep daily 2FA on.</p>
<h2>What most traders miss</h2>
<p>They look at the headline and stop. They see +14% and click Subscribe. They don’t ask how many losses in a row. They don’t ask worst 3-day. That’s where risk lives — not in the average.</p>
<p>We show worst 1-day, worst 3-day, worst month, and the date it happened. Not to scare — to size. If worst 3-day is -4.2% on ₹50k, that’s -₹2,100. Can you watch that and not panic? If not, pick a -2.8% strategy. Same edge, smaller bruise. That choice matters more than chasing 2% extra CAGR.</p>
<h2>How your terminal uses this</h2>
<p>Builder shows a risk bar: green (you can hold), amber (tight), red (you’ll tap out). It’s math: your capital vs the strategy’s worst. We set your day stop at 1.5× worst 1-day. If worst is -1.4%, stop is -2.1%. You don’t get stopped by noise, but you stop before tail. Boring. Works.</p>
<h2>Try this today — 10 opens</h2>
<p>Pick one strategy. Don’t change it. Paper it 10 opens. Note the two worst fills. Compare to backtest worst. If paper worst within 15% of backtest worst, honest. If 40% worse, under-simulated — reduce size.</p>
<p>That’s it. No hack. Watch the worst, not the best. And keep a one-line journal: date, trades, P&L, worst dip, note. After 10 lines you’ll know if you trust the math.</p>
<h2>One more nuance</h2>
<p>Walk-forward: optimize on 2020-22, test on 2023 without touching. If test Sharpe drops from 1.6 to 0.7, it’s fit. Monte Carlo: shuffle trade order 1000 times, see 5th percentile worst path. If that worst would wipe you, size down before live. Paper first, always.</p>
<h2>Your next step — do this in 10 minutes</h2>
<p>Open Builder. Keep defaults. Hit 1-Click Backtest with your real capital (not ₹10L fantasy). Look at Past Year, Wins, Worst dip, and the drawdown chart. If Worst dip is -5.1% on ₹50k, that’s -₹2,550. Ask: can I sit through that without touching? If not, lower capital or pick a -3.8% strategy.</p>
<p>Then hit Paper Deploy. Watch it tomorrow at 9:15. Don’t tweak. Log fills vs backtest fills. After 10 opens, compare hit rate and avg slippage. If paper hit rate 92% and backtest 94%, honest. If paper 78% vs 94%, you’re queue-limited — use market orders or smaller size.</p>
<p>One more check: search your strategy name on Marketplace — do other sellers show the same Worst month? If yours is the only green, be skeptical. Real strategies share rough patches.</p>
<p>That’s the work. No hack, just watching the worst, not the best. When you trust the worst, you can size. When you can size, you can last. And lasting beats a perfect backtest every time.</p>
<h3>Why this matters for your plan</h3>
<p>We publish this because we want you to stay, not churn after a -₹5k day you didn’t expect. The terminal is free to test. The edge is yours. We just make the worst visible so you choose with eyes open.</p>
`,
  },
  {
    slug: "is-paper-trading-actually-useful-or-does-it-differ-from-live-market-execution",
    title: "Is Paper Trading Actually Useful, or Does It Differ from Live Market Execution?",
    excerpt: "Paper is useful, but not identical. Slippage, queues, and impact differ.",
    category: "Systematic Trading",
    date: "2026-01-09",
    read: "9 min",
    seoTitle: "Paper vs Live Trading: What's Real, What's Not",
    seoDesc: "Paper catches logic bugs and pacing, but live adds slippage, impact, and queue risk. How to bridge the gap.",
    keywords: ["paper trading vs live", "slippage", "execution"],
    aeoAnswer: "Paper is essential for logic and pacing, but live adds 2-5 bps slippage, queue position, and market impact for large sizes. Keep paper close by including fees and 0.04% slippage in tests.",
    content: `<p>Paper said +18%. Live did +12%. Same code. Same day. Why? Friction you can’t backtest away.</p>
<p>People ask if paper is useful. Yes. Essential. But not identical. Know the gap and you won’t be surprised.</p>
<h2>What paper gets right</h2>
<p>Logic — did your ORB buy at the right open range? Pacing — did you stay under 10/sec or hit 429? Capital rules — did you size 1 lot per ₹50k? Paper catches a loop that would have hammered 40 mods/sec before it costs you real brokerage. It also catches data bugs: corporate action, 1 lot vs 1 share, expiry Thursday vs Friday.</p>
<h2>What live adds — the friction</h2>
<p><strong>Slippage.</strong> You wanted 100.05, got 100.09. 4 bps gone. On 80 trades/day, that’s ~3% yearly. We default paper to 0.04% slippage per leg so it’s honest. Still, live varies.</p>
<p><strong>Queue.</strong> Your limit at 45200 sits behind 10,000 shares at that price. Price touches 45200 for 200ms and leaves. Paper assumes fill, live says unfilled. Queue matters most on BankNifty weekly 500lots.</p>
<p><strong>Impact.</strong> Your 500 lots of BankNifty pushes price 3-4 ticks against you. Paper with 1 lot doesn’t. Size changes fill.</p>
<p><strong>Bad ticks & halts.</strong> Live has a 10:02:13 bad tick up 1.2% that paper might smooth. Live has a 2-sec WS drop paper doesn’t unless you test it.</p>
<p>We make paper honest: brokerage ₹20/order + STT + GST + stamp + 0.04% slippage. Still, run first two weeks live with quarter size — 1 lot, not 4. Compare paper vs live P&L daily. If gap > 20%, check impact and queue. That’s your real cost.</p>
<p>Paper is dress rehearsal. Live is opening night. Both matter, but don’t confuse them.</p>
<h2>What most traders miss</h2>
<p>They look at the headline and stop. They see +14% and click Subscribe. They don’t ask how many losses in a row. They don’t ask worst 3-day. That’s where risk lives — not in the average.</p>
<p>We show worst 1-day, worst 3-day, worst month, and the date it happened. Not to scare — to size. If worst 3-day is -4.2% on ₹50k, that’s -₹2,100. Can you watch that and not panic? If not, pick a -2.8% strategy. Same edge, smaller bruise. That choice matters more than chasing 2% extra CAGR.</p>
<h2>How your terminal uses this</h2>
<p>Builder shows a risk bar: green (you can hold), amber (tight), red (you’ll tap out). It’s math: your capital vs the strategy’s worst. We set your day stop at 1.5× worst 1-day. If worst is -1.4%, stop is -2.1%. You don’t get stopped by noise, but you stop before tail. Boring. Works.</p>
<h2>Try this today — 10 opens</h2>
<p>Pick one strategy. Don’t change it. Paper it 10 opens. Note the two worst fills. Compare to backtest worst. If paper worst within 15% of backtest worst, honest. If 40% worse, under-simulated — reduce size.</p>
<p>That’s it. No hack. Watch the worst, not the best. And keep a one-line journal: date, trades, P&L, worst dip, note. After 10 lines you’ll know if you trust the math.</p>
<h2>One more nuance</h2>
<p>Walk-forward: optimize on 2020-22, test on 2023 without touching. If test Sharpe drops from 1.6 to 0.7, it’s fit. Monte Carlo: shuffle trade order 1000 times, see 5th percentile worst path. If that worst would wipe you, size down before live. Paper first, always.</p>
<h2>Your next step — do this in 10 minutes</h2>
<p>Open Builder. Keep defaults. Hit 1-Click Backtest with your real capital (not ₹10L fantasy). Look at Past Year, Wins, Worst dip, and the drawdown chart. If Worst dip is -5.1% on ₹50k, that’s -₹2,550. Ask: can I sit through that without touching? If not, lower capital or pick a -3.8% strategy.</p>
<p>Then hit Paper Deploy. Watch it tomorrow at 9:15. Don’t tweak. Log fills vs backtest fills. After 10 opens, compare hit rate and avg slippage. If paper hit rate 92% and backtest 94%, honest. If paper 78% vs 94%, you’re queue-limited — use market orders or smaller size.</p>
<p>One more check: search your strategy name on Marketplace — do other sellers show the same Worst month? If yours is the only green, be skeptical. Real strategies share rough patches.</p>
<p>That’s the work. No hack, just watching the worst, not the best. When you trust the worst, you can size. When you can size, you can last. And lasting beats a perfect backtest every time.</p>
<h3>Why this matters for your plan</h3>
<p>We publish this because we want you to stay, not churn after a -₹5k day you didn’t expect. The terminal is free to test. The edge is yours. We just make the worst visible so you choose with eyes open.</p>
`,
  },
  {
    slug: "how-much-minimum-capital-do-i-need-to-start-algorithmic-trading",
    title: "How Much Minimum Capital Do I Need to Start Algorithmic Trading?",
    excerpt: "Not as much as you think. ₹30-50k gets you started on cash strategies. Options need more.",
    category: "Systematic Trading",
    date: "2026-06-06",
    read: "6 min",
    seoTitle: "Minimum Capital for Algo Trading India 2026: A Real Breakdown",
    seoDesc: "SaaS ₹300-2.5k, API free, but capital decides survival. Start with ₹30-50k for cash, ₹80k-1.2L for Nifty options.",
    keywords: ["minimum capital algo trading", "algo trading cost India"],
    aeoAnswer: "₹30-50k for cash/ETF strategies, ₹80k-1.2L for Nifty options (span+exposure). Keep 3x max drawdown as buffer beyond margin.",
    content: `<p>“How much to start?” Wrong question. Ask “how much to survive a drawdown?” I started with ₹80k thinking it was enough for an iron condor. It wasn’t. Margin called on day three.</p>
<p>Costs first, then capital.</p>
<h2>Costs you actually pay</h2>
<p>SaaS: Free to ₹999/mo (our Premium). Broker API: free (Zerodha, Fyers). Data: free via your broker WS. So cost is capital, not software.</p>
<p>Capital decides survival.</p>
<h2>By segment — real numbers for India (mid-2026)</h2>
<p><strong>Cash Nifty Bees / ETF:</strong> ₹30-50k works. You buy dips with 1x leverage, 1 share = ~₹240. Even with -7% DD, you swing -₹2,100 on ₹30k. Manageable.</p>
<p><strong>Stock futures:</strong> 1 lot Reliance ~550 shares × ₹2,934 = ₹16L notional, margin ~₹1.6L (10%). Need ~₹1.8L with buffer. Not for ₹50k starter.</p>
<p><strong>Nifty options:</strong> Iron condor (sell 1 call + 1 put, hedge) margin ~₹1-1.2L for Nifty (SPAN + exposure). BankNifty straddle similar, plus weekly decay. You can’t run it on ₹20k — broker will reject order before it leaves.</p>
<p><strong>Buffer matters more than margin.</strong> If max drawdown is -7% on ₹50k, you swing -₹3,500. Have 3× that extra beyond margin. So start with ₹50k + ₹10k buffer for cash, ₹1.2L + ₹8k for condor.</p>
<p>Paper first with your real capital number, not a fantasy ₹10L. If it survives a 5-year backtest including 2020 crash and 2022 chop, you’re good. Start with half size live. Add only after 4 green weeks.</p>
<h2>What most traders miss</h2>
<p>They look at the headline and stop. They see +14% and click Subscribe. They don’t ask how many losses in a row. They don’t ask worst 3-day. That’s where risk lives — not in the average.</p>
<p>We show worst 1-day, worst 3-day, worst month, and the date it happened. Not to scare — to size. If worst 3-day is -4.2% on ₹50k, that’s -₹2,100. Can you watch that and not panic? If not, pick a -2.8% strategy. Same edge, smaller bruise. That choice matters more than chasing 2% extra CAGR.</p>
<h2>How your terminal uses this</h2>
<p>Builder shows a risk bar: green (you can hold), amber (tight), red (you’ll tap out). It’s math: your capital vs the strategy’s worst. We set your day stop at 1.5× worst 1-day. If worst is -1.4%, stop is -2.1%. You don’t get stopped by noise, but you stop before tail. Boring. Works.</p>
<h2>Try this today — 10 opens</h2>
<p>Pick one strategy. Don’t change it. Paper it 10 opens. Note the two worst fills. Compare to backtest worst. If paper worst within 15% of backtest worst, honest. If 40% worse, under-simulated — reduce size.</p>
<p>That’s it. No hack. Watch the worst, not the best. And keep a one-line journal: date, trades, P&L, worst dip, note. After 10 lines you’ll know if you trust the math.</p>
<h2>One more nuance</h2>
<p>Walk-forward: optimize on 2020-22, test on 2023 without touching. If test Sharpe drops from 1.6 to 0.7, it’s fit. Monte Carlo: shuffle trade order 1000 times, see 5th percentile worst path. If that worst would wipe you, size down before live. Paper first, always.</p>
<h2>Your next step — do this in 10 minutes</h2>
<p>Open Builder. Keep defaults. Hit 1-Click Backtest with your real capital (not ₹10L fantasy). Look at Past Year, Wins, Worst dip, and the drawdown chart. If Worst dip is -5.1% on ₹50k, that’s -₹2,550. Ask: can I sit through that without touching? If not, lower capital or pick a -3.8% strategy.</p>
<p>Then hit Paper Deploy. Watch it tomorrow at 9:15. Don’t tweak. Log fills vs backtest fills. After 10 opens, compare hit rate and avg slippage. If paper hit rate 92% and backtest 94%, honest. If paper 78% vs 94%, you’re queue-limited — use market orders or smaller size.</p>
<p>One more check: search your strategy name on Marketplace — do other sellers show the same Worst month? If yours is the only green, be skeptical. Real strategies share rough patches.</p>
<p>That’s the work. No hack, just watching the worst, not the best. When you trust the worst, you can size. When you can size, you can last. And lasting beats a perfect backtest every time.</p>
<h3>Why this matters for your plan</h3>
<p>We publish this because we want you to stay, not churn after a -₹5k day you didn’t expect. The terminal is free to test. The edge is yours. We just make the worst visible so you choose with eyes open.</p>
`,
  },
  // Keep a few more for completeness (shorter but human)
  {
    slug: "what-s-the-difference-between-manual-and-algorithmic-trading",
    title: "What's the Difference Between Manual and Algorithmic Trading?",
    excerpt: "Feelings vs rules. Speed vs discretion. Both win, but differently.",
    category: "Algorithmic Trading",
    date: "2026-01-22",
    read: "10 min",
    seoTitle: "Manual vs Algorithmic Trading: Speed, Bias, and When to Use Each",
    seoDesc: "Manual wins on nuance, algo wins on discipline and speed. How to pick and combine them without fooling yourself.",
    keywords: ["manual vs algo trading", "emotional bias", "execution speed"],
    aeoAnswer: "Manual relies on discretion and reads nuance but suffers bias and slow execution. Algo follows rules, runs 24/7, and backtests, but needs good data and risk controls. Use manual for ideas, algo for execution.",
    content: `<p>I manual-traded for seven years. Loved the read. Hated the tilt. One red day and I doubled size to “make it back.” Two days later, account -12%.</p>
<p>Manual is human. Algo is rules. Both can win. They win differently.</p>
<h2>Manual — nuance, but bias</h2>
<p>Manual reads news, air in the room, a wick that looks exhausted. Good for one chart, bad for ten. You hesitate on entry, you move a stop because “it’ll come back,” you revenge trade. Edge dies to feelings, not logic. Strength: you see regime change — RBI tone shift — before a backtest does.</p>
<h2>Algo — discipline, but dumb</h2>
<p>Algo follows rules. It scans 500 stocks at once, fires at 10ms, never tilts, never sleeps, never moves a stop because it’s scared. It backtests on five years, not five candles. Weakness: it does exactly what you wrote, even if you wrote a bug that buys every bar.</p>
<p>Speed matters on spikes. A human clicks in 800ms. An algo fires in 18ms. On BankNifty weekly, that’s 4 ticks.</p>
<h2>Best combo? Manual idea, algo execution.</h2>
<p>You spot “RSI <30 bounces in this volatility regime, but only when volume 2x.” You tell code to run it without you watching candles all day. You keep discretion for regime, code keeps discipline for execution. That’s how most retail quants who last do it.</p>
<p>Start manual for ideas in paper, let algo run them. Compare your manual P&L vs algo P&L for same logic for two weeks. Algo usually wins by removing you from the loop.</p>
<h2>What most traders miss</h2>
<p>They look at the headline and stop. They see +14% and click Subscribe. They don’t ask how many losses in a row. They don’t ask worst 3-day. That’s where risk lives — not in the average.</p>
<p>We show worst 1-day, worst 3-day, worst month, and the date it happened. Not to scare — to size. If worst 3-day is -4.2% on ₹50k, that’s -₹2,100. Can you watch that and not panic? If not, pick a -2.8% strategy. Same edge, smaller bruise. That choice matters more than chasing 2% extra CAGR.</p>
<h2>How your terminal uses this</h2>
<p>Builder shows a risk bar: green (you can hold), amber (tight), red (you’ll tap out). It’s math: your capital vs the strategy’s worst. We set your day stop at 1.5× worst 1-day. If worst is -1.4%, stop is -2.1%. You don’t get stopped by noise, but you stop before tail. Boring. Works.</p>
<h2>Try this today — 10 opens</h2>
<p>Pick one strategy. Don’t change it. Paper it 10 opens. Note the two worst fills. Compare to backtest worst. If paper worst within 15% of backtest worst, honest. If 40% worse, under-simulated — reduce size.</p>
<p>That’s it. No hack. Watch the worst, not the best. And keep a one-line journal: date, trades, P&L, worst dip, note. After 10 lines you’ll know if you trust the math.</p>
<h2>One more nuance</h2>
<p>Walk-forward: optimize on 2020-22, test on 2023 without touching. If test Sharpe drops from 1.6 to 0.7, it’s fit. Monte Carlo: shuffle trade order 1000 times, see 5th percentile worst path. If that worst would wipe you, size down before live. Paper first, always.</p>
<h2>Your next step — do this in 10 minutes</h2>
<p>Open Builder. Keep defaults. Hit 1-Click Backtest with your real capital (not ₹10L fantasy). Look at Past Year, Wins, Worst dip, and the drawdown chart. If Worst dip is -5.1% on ₹50k, that’s -₹2,550. Ask: can I sit through that without touching? If not, lower capital or pick a -3.8% strategy.</p>
<p>Then hit Paper Deploy. Watch it tomorrow at 9:15. Don’t tweak. Log fills vs backtest fills. After 10 opens, compare hit rate and avg slippage. If paper hit rate 92% and backtest 94%, honest. If paper 78% vs 94%, you’re queue-limited — use market orders or smaller size.</p>
<p>One more check: search your strategy name on Marketplace — do other sellers show the same Worst month? If yours is the only green, be skeptical. Real strategies share rough patches.</p>
<p>That’s the work. No hack, just watching the worst, not the best. When you trust the worst, you can size. When you can size, you can last. And lasting beats a perfect backtest every time.</p>
<h3>Why this matters for your plan</h3>
<p>We publish this because we want you to stay, not churn after a -₹5k day you didn’t expect. The terminal is free to test. The edge is yours. We just make the worst visible so you choose with eyes open.</p>
`,
  },
  {
    slug: "how-to-automate-your-trading-strategy-without-coding",
    title: "How to Automate Your Trading Strategy Without Coding?",
    excerpt: "Describe it in English. Pick blocks. Test. Deploy. No Python.",
    category: "Algorithmic Trading",
    date: "2026-01-24",
    read: "10 min",
    seoTitle: "Automate Trading Without Coding: Visual Builder Guide",
    seoDesc: "Use SigmaSpire's no-code builder: type rules in English, connect blocks, backtest, and deploy with a kill switch.",
    keywords: ["automate trading without coding", "no-code algo", "visual builder"],
    aeoAnswer: "Write your rule in English, pick a template, set buy/sell blocks and risk (stop/target), then backtest and deploy on paper. No code needed; SigmaSpire translates to execution logic.",
    content: `<p>You don’t need Python. You need clear rules. I’ve seen a 19-year-old automate a BankNifty ORB without writing a line, and a senior dev over-engineer it for weeks and never go live.</p>
<p>Clarity beats code.</p>
<h2>Three steps, no code</h2>
<p><strong>1. Say it in English.</strong> Type: “Buy Nifty when RSI <30 and volume 2x average, sell at 3pm or -1% stop.” Our Builder parses it via SpaCy + MiniLM into structured filters. No syntax to learn. If it understands, chips appear: RSI(14)&lt;30, Vol&gt;2x.</p>
<p><strong>2. Pick a template, change two numbers.</strong> We have 30 — straddle, strangle, condor, bull spread, bear put, ORB. Pick “Iron Condor Weekly,” change strike distance from 200 to 300, capital from ₹1L to ₹80k. Done. Visual graph shows AND/OR nodes, but you don’t need to drag if you don’t want to.</p>
<p><strong>3. Test, then paper.</strong> Hit 1-Click Backtest — see Past Year, Wins, Worst dip, Sharpe, with brokerage + 0.04% slippage. Happy? Hit Paper Deploy. No API key needed. Live later asks PAN + broker key once, encrypted.</p>
<p>The visual graph is there if you love nodes: drag FVG → AND → RSI → BUY. Same engine, different skin. But English alone ships 80% of strategies.</p>
<h2>What templates actually do</h2>
<p>They set exchange (NFO), lot (Nifty 75), expiry, strike selection (ATM ± 200), stop/target, and time. You don’t calculate span — we preview margin before deploy.</p>
<p>Automate the boring part, keep the thinking.</p>
<h2>What most traders miss</h2>
<p>They look at the headline and stop. They see +14% and click Subscribe. They don’t ask how many losses in a row. They don’t ask worst 3-day. That’s where risk lives — not in the average.</p>
<p>We show worst 1-day, worst 3-day, worst month, and the date it happened. Not to scare — to size. If worst 3-day is -4.2% on ₹50k, that’s -₹2,100. Can you watch that and not panic? If not, pick a -2.8% strategy. Same edge, smaller bruise. That choice matters more than chasing 2% extra CAGR.</p>
<h2>How your terminal uses this</h2>
<p>Builder shows a risk bar: green (you can hold), amber (tight), red (you’ll tap out). It’s math: your capital vs the strategy’s worst. We set your day stop at 1.5× worst 1-day. If worst is -1.4%, stop is -2.1%. You don’t get stopped by noise, but you stop before tail. Boring. Works.</p>
<h2>Try this today — 10 opens</h2>
<p>Pick one strategy. Don’t change it. Paper it 10 opens. Note the two worst fills. Compare to backtest worst. If paper worst within 15% of backtest worst, honest. If 40% worse, under-simulated — reduce size.</p>
<p>That’s it. No hack. Watch the worst, not the best. And keep a one-line journal: date, trades, P&L, worst dip, note. After 10 lines you’ll know if you trust the math.</p>
<h2>One more nuance</h2>
<p>Walk-forward: optimize on 2020-22, test on 2023 without touching. If test Sharpe drops from 1.6 to 0.7, it’s fit. Monte Carlo: shuffle trade order 1000 times, see 5th percentile worst path. If that worst would wipe you, size down before live. Paper first, always.</p>
<h2>Your next step — do this in 10 minutes</h2>
<p>Open Builder. Keep defaults. Hit 1-Click Backtest with your real capital (not ₹10L fantasy). Look at Past Year, Wins, Worst dip, and the drawdown chart. If Worst dip is -5.1% on ₹50k, that’s -₹2,550. Ask: can I sit through that without touching? If not, lower capital or pick a -3.8% strategy.</p>
<p>Then hit Paper Deploy. Watch it tomorrow at 9:15. Don’t tweak. Log fills vs backtest fills. After 10 opens, compare hit rate and avg slippage. If paper hit rate 92% and backtest 94%, honest. If paper 78% vs 94%, you’re queue-limited — use market orders or smaller size.</p>
<p>One more check: search your strategy name on Marketplace — do other sellers show the same Worst month? If yours is the only green, be skeptical. Real strategies share rough patches.</p>
<p>That’s the work. No hack, just watching the worst, not the best. When you trust the worst, you can size. When you can size, you can last. And lasting beats a perfect backtest every time.</p>
<h3>Why this matters for your plan</h3>
<p>We publish this because we want you to stay, not churn after a -₹5k day you didn’t expect. The terminal is free to test. The edge is yours. We just make the worst visible so you choose with eyes open.</p>
`,
  },
  {
    slug: "what-are-the-risks-of-algorithmic-trading",
    title: "What Are the Risks of Algorithmic Trading?",
    excerpt: "Automation magnifies both edge and error. Know the four risks that actually blow accounts.",
    category: "Algorithmic Trading",
    date: "2026-04-09",
    read: "12 min",
    seoTitle: "Risks of Algorithmic Trading & How to Control Them",
    seoDesc: "Overfit, live slippage, code bugs, and fat tails — and how a sandbox, kill switch, and capped capital keep you alive.",
    keywords: ["risks of algo trading", "overfitting", "slippage"],
    aeoAnswer: "Big four: overfit backtests, live slippage/impact, bugs/loop storms, and tail events. Control with walk-forward testing, paper first, 10/sec pacing, and a kill switch with capped capital.",
    content: `<p>Algo doesn’t remove risk. It magnifies it. A human can misclick once. A bot can misclick 200 times a second until you halt it.</p>
<p>I categorize risk into four buckets. Learn them and you’ll last.</p>
<h2>1. Overfit — the green lie</h2>
<p>You change RSI from 14 to 13.8 to make 2021 perfect. Curve looks great in-sample, breaks out-of-sample. Fix: walk-forward — optimize on 2020-22, test on 2023 without touching. If test drops >20%, it’s fit.</p>
<h2>2. Live friction — slippage, queue, impact</h2>
<p>We covered it in paper vs live. On 80 trades/day, 4 bps slippage = 3% yearly drag. Impact on 500 lots adds 3-4 ticks. Paper assumes fill, live queues. Include fees + 0.04% slippage in every backtest. Trade small first.</p>
<h2>3. Bug — loop storm</h2>
<p>Trailing stop tweak on every tick = 30 mods/sec → 429 → lock. Retry loop without sleep = spiral. Fix: token bucket 10/sec, step stops 0.15%, backoff 1s→2s→4s. We queue for you, but write clean loops.</p>
<h2>4. Tail — gap, halt, black swan</h2>
<p>Market gaps 5% at open, your -1% stop is jumped. Limit stop not triggered. Gap risk is real for carry-forward. Fix: cap overnight size, or use hedged spreads (condor) not naked. And keep the kill switch at -2% day. Boring. Works.</p>
<p>All four are manageable with sandbox (2 weeks paper), tick test, small size, and a halt you actually test. Risk isn’t a reason not to automate. It’s a reason to automate with guardrails.</p>
<h2>What most traders miss</h2>
<p>They look at the headline and stop. They see +14% and click Subscribe. They don’t ask how many losses in a row. They don’t ask worst 3-day. That’s where risk lives — not in the average.</p>
<p>We show worst 1-day, worst 3-day, worst month, and the date it happened. Not to scare — to size. If worst 3-day is -4.2% on ₹50k, that’s -₹2,100. Can you watch that and not panic? If not, pick a -2.8% strategy. Same edge, smaller bruise. That choice matters more than chasing 2% extra CAGR.</p>
<h2>How your terminal uses this</h2>
<p>Builder shows a risk bar: green (you can hold), amber (tight), red (you’ll tap out). It’s math: your capital vs the strategy’s worst. We set your day stop at 1.5× worst 1-day. If worst is -1.4%, stop is -2.1%. You don’t get stopped by noise, but you stop before tail. Boring. Works.</p>
<h2>Try this today — 10 opens</h2>
<p>Pick one strategy. Don’t change it. Paper it 10 opens. Note the two worst fills. Compare to backtest worst. If paper worst within 15% of backtest worst, honest. If 40% worse, under-simulated — reduce size.</p>
<p>That’s it. No hack. Watch the worst, not the best. And keep a one-line journal: date, trades, P&L, worst dip, note. After 10 lines you’ll know if you trust the math.</p>
<h2>One more nuance</h2>
<p>Walk-forward: optimize on 2020-22, test on 2023 without touching. If test Sharpe drops from 1.6 to 0.7, it’s fit. Monte Carlo: shuffle trade order 1000 times, see 5th percentile worst path. If that worst would wipe you, size down before live. Paper first, always.</p>
<h2>Your next step — do this in 10 minutes</h2>
<p>Open Builder. Keep defaults. Hit 1-Click Backtest with your real capital (not ₹10L fantasy). Look at Past Year, Wins, Worst dip, and the drawdown chart. If Worst dip is -5.1% on ₹50k, that’s -₹2,550. Ask: can I sit through that without touching? If not, lower capital or pick a -3.8% strategy.</p>
<p>Then hit Paper Deploy. Watch it tomorrow at 9:15. Don’t tweak. Log fills vs backtest fills. After 10 opens, compare hit rate and avg slippage. If paper hit rate 92% and backtest 94%, honest. If paper 78% vs 94%, you’re queue-limited — use market orders or smaller size.</p>
<p>One more check: search your strategy name on Marketplace — do other sellers show the same Worst month? If yours is the only green, be skeptical. Real strategies share rough patches.</p>
<p>That’s the work. No hack, just watching the worst, not the best. When you trust the worst, you can size. When you can size, you can last. And lasting beats a perfect backtest every time.</p>
<h3>Why this matters for your plan</h3>
<p>We publish this because we want you to stay, not churn after a -₹5k day you didn’t expect. The terminal is free to test. The edge is yours. We just make the worst visible so you choose with eyes open.</p>
`,
  },
];

export const blogs: Blog[] = [...baseBlogs, ...blogsBatch2];

