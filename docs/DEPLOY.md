# Deploy and submit (checklist)

## A. Each teammate: own repo (Hack2Skill needs this, do NOT fork)

1. Unzip the shared folder. Check there is **no** `.env` and no `.venv` in it.
2. On github.com (your own account) create a **new empty repo**, e.g. `signaldesk-promptwaves`. Public.
3. In the unzipped folder:
   ```bash
   git init -b main
   git add -A
   git commit -m "SignalDesk: AI research desk for Indian retail investors"
   git remote add origin https://github.com/<your-username>/signaldesk-promptwaves.git
   git push -u origin main
   ```
4. Hack2Skill (hack2skill.com/event/promptwars-x-jsmyn_labs): your repo link, your LinkedIn profile link.
   Deployed link is optional there, paste the repo link. Preferred by 9 Dec 11 PM, late is accepted.

## B. Deploy once (Devfolio needs a deployed link): Streamlit Community Cloud, free

Vercel is not suitable: Streamlit needs a long-running server.

1. Go to share.streamlit.io and sign in with GitHub. New app > pick one teammate's repo, branch `main`, main file `app.py`.
2. Advanced settings: **Python 3.11**. Paste the contents of `.streamlit/secrets.toml.example` into **Secrets**, with the real `NVIDIA_API_KEY`.
3. Deploy. The first run has an empty cache, so it fetches live data (slower, about 2 minutes with the LLM on).
4. Open the app once and press **Run analysis** so it is warm before judging.
5. If Yahoo Finance rate-limits the cloud server, the app falls back to cached data; keep the local demo video as a backup.

## C. Devfolio (before 10 Dec 10 PM): promptwaves.devfolio.co

All four are required: working **demo video**, **screenshots**, **deployed link**, **GitHub repo**.
The README already lists the data sources and discloses the AI assistant and model (the handbook requires both).
Screenshots to take: Forecasts tab, Cited evidence tab, Quarantine tab (after the 3 shock buttons), Paper portfolio + stress test, Backtest tab, Explain simply (English and Hinglish).

## D. Before judging
- Keep the WhatsApp group open: the surprise round is announced there on 10 Dec.
- Regenerate your NVIDIA key after the hackathon (it was shared in a chat).
- Never commit `.env` or a real `secrets.toml`.
