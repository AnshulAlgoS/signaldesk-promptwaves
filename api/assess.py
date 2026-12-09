"""Vercel serverless function: runs the REAL SignalDesk manipulation + injection filters on one item.
Pure standard library, no LLM, answers instantly. POST {"text": "...", "source": "..."}"""

import json
import os
import sys
from http.server import BaseHTTPRequestHandler

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))

from signaldesk.safety import injection, manipulation  # noqa: E402
from signaldesk.safety.trust import source_trust  # noqa: E402
from signaldesk.store import Document  # noqa: E402

HEADERS = {
    "content-type": "application/json",
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "POST, OPTIONS",
    "access-control-allow-headers": "content-type",
}


def assess(text: str, source: str) -> dict:
    """Run the real injection + manipulation filters on one item and return the verdict."""
    doc = Document(id="probe", kind="feed", source=source, text=text, ticker=None, trust=source_trust(source))
    a = manipulation.assess([doc])["probe"]
    return {
        "verdict": a.verdict,
        "score": a.score,
        "flags": a.flags,
        "reasons": a.reasons,
        "trust": doc.trust,
        "injection_patterns": len(injection.scan(text)),
        "sanitised": injection.sanitise(text),
        "would_reach_agents": a.verdict == "accepted",
    }


class handler(BaseHTTPRequestHandler):
    """Vercel serverless HTTP handler for POST /api/assess."""

    def _send(self, code: int, obj: dict) -> None:
        body = json.dumps(obj).encode()
        self.send_response(code)
        for k, v in HEADERS.items():
            self.send_header(k, v)
        self.send_header("content-length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        """Answer CORS preflight."""
        self._send(204, {})

    def do_POST(self):
        """Validate the JSON body (length-limited) and return the assessment."""
        try:
            n = min(int(self.headers.get("content-length") or 0), 20000)
            body = json.loads(self.rfile.read(n) or b"{}")
            text = str(body.get("text", ""))[:2500]
            source = str(body.get("source", "user"))[:80]
            if not text.strip():
                return self._send(400, {"error": "text required"})
            self._send(200, assess(text, source))
        except Exception as e:  # never leak a stack trace
            self._send(500, {"error": type(e).__name__})
