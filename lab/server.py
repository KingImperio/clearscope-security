#!/usr/bin/env python3
"""Deliberately vulnerable local lab replica of the Fintrage findings.

FOR LOCAL DEMONSTRATION ONLY. Binds 127.0.0.1, uses fake data, no real
customer data, no external network calls. Each weakness mirrors a finding
from the ClearScope case study (C-ids in comments).
"""
import base64, hashlib, hmac, json, os, re, secrets, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit, unquote

PORT = int(os.environ.get("LAB_PORT", "8791"))
SECRET = b"lab-only-not-a-real-secret"
USERS = {}          # phone -> user record
UPLOADS = {}        # filename -> (bytes, content-type)
LOGIN_ATTEMPTS = 0  # C12: counted, never limited


# ---------- tiny JWT helpers ----------
def b64u(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def unb64u(s: str) -> bytes:
    return base64.urlsafe_b64decode((s + "=" * (-len(s) % 4)).encode())


def sign(msg: bytes) -> str:
    return b64u(hmac.new(SECRET, msg, hashlib.sha256).digest())


def make_token(payload: dict) -> str:
    header = b64u(json.dumps({"alg": "HS256", "typ": "JWT"}).encode())
    body = b64u(json.dumps(payload).encode())
    return f"{header}.{body}.{sign(f'{header}.{body}'.encode())}"


def read_token(tok: str):
    try:
        h, p, s = tok.split(".")
        if not hmac.compare_digest(sign(f"{h}.{p}".encode()), s):
            return None
        return json.loads(unb64u(p))
    except Exception:
        return None


def hash_pw(pw: str, salt: str) -> str:
    # Stands in for bcrypt: a slow, salted hash. C20 leaks this.
    return "$pbkdf2-sha256$" + salt + "$" + hashlib.pbkdf2_hmac(
        "sha256", pw.encode(), salt.encode(), 60000).hex()


HOME = """<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>Finlab</title><style>
body{background:#0b1020;color:#e6e6e6;font-family:system-ui,sans-serif;margin:0}
main{max-width:460px;margin:8vh auto;padding:32px;border:1px solid #223;border-radius:16px;background:#101a2e}
input{width:100%;padding:10px;margin:6px 0 14px;border-radius:8px;border:1px solid #344;background:#0b1020;color:#eee;box-sizing:border-box}
button{width:100%;padding:11px;border-radius:8px;border:0;background:#f97316;color:#111;font-weight:700}
h1{margin:0 0 4px}small{color:#8a94a6}
</style></head><body><main>
<h1>Finlab</h1><small>Local vulnerable replica &mdash; fake data only</small>
<h2 style="margin-top:22px">Log in</h2>
<form onsubmit="event.preventDefault();fetch('/api/v1/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({identifier:document.getElementById('u').value,password:document.getElementById('p').value})}).then(r=>r.text()).then(t=>document.getElementById('out').textContent=t)">
<input id="u" placeholder="Phone or email"><input id="p" type="password" placeholder="Password">
<button>Log in</button></form><pre id="out" style="white-space:pre-wrap"></pre>
</main></body></html>"""


class H(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *a):
        pass

    # ---------- helpers ----------
    def cors(self):
        # C11: origin is locked, but every method is advertised.
        origin = self.headers.get("Origin")
        if origin in ("http://127.0.0.1:8790", "http://localhost:8790"):
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Access-Control-Allow-Credentials", "true")
        self.send_header("Access-Control-Allow-Methods",
                         "GET,HEAD,PUT,PATCH,POST,DELETE")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        # C10: no X-Frame-Options, no CSP, no nosniff, no Referrer-Policy.

    def send(self, code, obj=None, raw=None, ctype="application/json",
             headers=None):
        body = raw if raw is not None else json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.cors()
        for k, v in (headers or {}).items():
            self.send_header(k, v)
        self.end_headers()
        try:
            self.wfile.write(body)
        except BrokenPipeError:
            pass

    def body_json(self):
        n = int(self.headers.get("Content-Length") or 0)
        try:
            return json.loads(self.rfile.read(n) or b"{}")
        except Exception:
            return {}

    def cookie(self, name):
        for part in (self.headers.get("Cookie") or "").split(";"):
            k, _, v = part.strip().partition("=")
            if k == name:
                return unquote(v)
        return None

    def current_user(self):
        tok = self.cookie("access_token")
        p = read_token(tok) if tok else None
        if not p:
            return None
        return next((u for u in USERS.values() if u["id"] == p.get("uid")), None)

    # ---------- verbs ----------
    def do_OPTIONS(self):
        self.send_response(204)
        self.cors()
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_GET(self):
        path = urlsplit(self.path).path

        if path == "/":
            return self.send(200, raw=HOME.encode(), ctype="text/html")

        if path == "/api/v1/me":
            user = self.current_user()
            if not user:
                return self.send(401, {"message": "Not authenticated"})
            # C20: whole record, including the password hash + BVN + ID doc.
            return self.send(200, {"user": {
                "email": user["email"], "bvn": user["bvn"],
                "password": user["password"], "role": user["role"],
                "idCard": user["idCard"]}})

        if path.startswith("/uploads/"):
            # C21: KYC documents served with no auth, cached publicly.
            name = unquote(path.split("/uploads/", 1)[1])
            if name in UPLOADS:
                data, ctype = UPLOADS[name]
                return self.send(200, raw=data, ctype=ctype, headers={
                    "Cache-Control": "public, max-age=2592000, immutable"})
            return self.send(404, {"message": "Not found"})

        if path.startswith("/api/v1/"):
            # C13: echoes the requested route back.
            return self.send(404, {"message": f"Route {path} not found"})

        # C3: unbranded dead end.
        return self.send(404, raw=b"<h1>404</h1><p>This page could not be found.</p>",
                         ctype="text/html")

    def do_POST(self):
        path = urlsplit(self.path).path
        b = self.body_json()

        if path == "/api/v1/registration":
            phone = b.get("phoneNumber") or b.get("phone")
            if phone in USERS:
                # C2: account enumeration via a distinct error.
                return self.send(409, {"success": False,
                                       "message": "Phone number already registered"})
            salt = secrets.token_hex(8)
            code = "8968"
            user = {"id": secrets.token_hex(4), "phone": phone,
                    "email": b.get("email"), "bvn": b.get("bvn"),
                    "password": hash_pw(b.get("password", ""), salt),
                    "role": "applicant", "activated": False,
                    "activationCode": code, "idCard": None}
            USERS[phone] = user
            # C19: the activation token carries the plaintext password + code.
            token = make_token({"user": {"bvn": user["bvn"],
                                         "password": b.get("password")},
                                "activationCode": code,
                                "iat": int(time.time())})
            return self.send(201, {"success": True, "activationToken": token})

        if path == "/api/v1/activate-user":
            p = read_token(b.get("activation_token", ""))
            if not p:
                return self.send(400, {"success": False, "message": "Invalid token"})
            if p.get("activationCode") != b.get("activation_code"):
                return self.send(400, {"success": False, "message": "Invalid activation code"})
            user = next((u for u in USERS.values() if u["bvn"] == p["user"]["bvn"]), None)
            if not user:
                return self.send(400, {"success": False, "message": "Unknown user"})
            # C22: signup accepted it, activation enforces a stricter policy.
            pw = p["user"]["password"]
            if not re.search(r"[^A-Za-z0-9]", pw):
                return self.send(400, {"success": False,
                                       "message": "Password must contain at least one special character"})
            user["activated"] = True
            return self.send(201, {"success": True, "message": "Account activated"})

        if path == "/api/v1/login":
            global LOGIN_ATTEMPTS
            LOGIN_ATTEMPTS += 1
            ident = b.get("identifier", "")
            user = next((u for u in USERS.values()
                         if u["phone"] == ident or u["email"] == ident), None)
            if not user:
                return self.send(400, {"success": False, "message": "Invalid credentials"})
            salt = user["password"].split("$")[2]
            if user["password"] != hash_pw(b.get("password", ""), salt):
                return self.send(400, {"success": False, "message": "Invalid credentials"})
            tok = make_token({"uid": user["id"]})
            return self.send(200, {"success": True, "message": "Logged in"},
                             headers={"Set-Cookie":
                                      f"access_token={tok}; HttpOnly; Path=/; SameSite=Lax"})

        if path == "/api/v1/forgot-password":
            ident = b.get("identifier", "")
            user = next((u for u in USERS.values()
                         if u["phone"] == ident or u["email"] == ident), None)
            if not user:
                # C2: forgot-password reveals whether the account exists.
                return self.send(404, {"success": False,
                                       "message": "No account found for that phone/email"})
            return self.send(200, {"success": True, "message": "Reset code sent"})

        if path == "/api/v1/upload-id":
            name = b.get("filename", "id.png")
            data = base64.b64decode(b.get("data", ""))
            UPLOADS[name] = (data, "image/png")
            user = self.current_user()
            if user:
                user["idCard"] = {"url": f"http://127.0.0.1:{PORT}/uploads/{name}"}
            return self.send(201, {"success": True,
                                   "url": f"http://127.0.0.1:{PORT}/uploads/{name}"})

        return self.send(404, {"message": f"Route {path} not found"})


if __name__ == "__main__":
    print(f"Vulnerable lab on http://127.0.0.1:{PORT} (local only)")
    ThreadingHTTPServer(("127.0.0.1", PORT), H).serve_forever()
