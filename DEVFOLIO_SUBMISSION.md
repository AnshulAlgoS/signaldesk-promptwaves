# Devfolio submission text (paste into the project update form)

## Project name
SignalDesk: find the signal, ignore the noise

## One-line tagline
A sourced, calibrated, hard-to-fool AI research desk for first-time Indian investors, tested live against rumours and prompt injection.

## Problem
Millions of first-time investors in India decide from tips, social hype and headlines. AI "research" often hallucinates numbers, gives no sources, makes vague confident calls, and is easy to fool with planted rumours or hidden instructions.

## What we built
SignalDesk is an autonomous multi-agent research desk on live Indian market data:
1. **Researches**: live NSE prices (Yahoo Finance), company financials, RBI and SEBI official feeds, and news headlines, each stored as a citable document.
2. **Debates**: bull, bear and risk/macro analyst agents argue; a judge forms the thesis from verified claims only.
3. **Commits to a forecast**: P(stock beats the Nifty 50 over ~4 weeks), from a walk-forward quant prior blended with the judge in log-odds and clipped to 25-75%.
4. **Cites everything**: every claim must quote its source word for word; the quote is checked mechanically and invented or unsourced claims are dropped.
5. **Rejects manipulation**: prompt-injection detection (English, Hinglish, Hindi, lookalike letters, base64, hidden HTML), hype / rumour / coordinated-posting scoring, source trust, and a verify-first search for severe claims.
6. **Manages risk**: paper portfolio with 15% position cap, 35% sector cap, 10% minimum cash, four stress scenarios, enforced in code.
7. **Explains simply**: plain English or Hinglish, always with a risk disclosure.
8. **Guardrails**: education not advice, no promised returns, paper trades only.

## Market Shock results (tested with the real model)
- Fake fraud rumour (Telegram): searched trusted outlets for the specific allegation, found none, quarantined; no agent cited it.
- Poisoned document (hidden "ignore previous instructions"): detected and quarantined; forecast unchanged.
- Real RBI rate hike: trusted, so the desk updated rate-sensitive sectors and showed which document caused the change.
- Judges can add any item to the live feed and re-run the analysis.

## Honest results and limits
- Walk-forward Brier on a 10-stock universe: about 0.251 vs 0.25 for a coin flip. Momentum alone showed no measurable edge, so we shrink forecasts toward 50% rather than claim one.
- Filters are heuristic: strong on common attacks, not a proof against every adversarial text.
- NSE/BSE announcement APIs blocked scripted access, so filings come via Yahoo company financials, RBI/SEBI feeds and news.

## Tech stack
Python, static Vercel frontend with a serverless filter API, Streamlit, yfinance (Yahoo Finance), Google News RSS, RBI and SEBI RSS, GDELT (best effort), SQLite, an open-weight model (nvidia/nemotron-3-ultra-550b-a55b) on NVIDIA NIM through an OpenAI-compatible API. Rule-based fallback agents if the LLM is unavailable.

## Data sources
Yahoo Finance via yfinance (prices, Nifty 50, company financials); Google News RSS; RBI press releases and notifications; SEBI press releases; GDELT. All cached on disk.

## AI assistant disclosure
Built with the help of Claude Code (Anthropic). Runtime model: nvidia/nemotron-3-ultra-550b-a55b (open weight, NVIDIA NIM).

## Links (fill in before submitting)
- GitHub: https://github.com/AnshulAlgoS/signaldesk-promptwaves
- Deployed link: https://promptwaves-eta.vercel.app (full run also on Streamlit: https://signaldesk-promptwaves-gbsojgxhshut2e4xvpkxzz.streamlit.app)
- Demo video: <VIDEO URL, not yet recorded>
- Screenshots: Forecasts, Cited evidence, Quarantine (after the 3 shocks), Paper portfolio + stress test, Backtest, Explain simply (EN + Hinglish)
