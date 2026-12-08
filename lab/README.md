# Local red-team lab

A deliberately vulnerable replica of the Fintrage findings, so the attack
chain can be reproduced **without touching any real system**.

- `server.py` - the vulnerable app (binds `127.0.0.1`, fake data only)
- `attack_chain.py` - runs the chain and prints receipts
- `evidence.txt` - the last captured run

Each weakness in the server is commented with the finding it mirrors
(C2, C3, C10-C13, C19-C22).

## Run it

```bash
# terminal 1
python3 lab/server.py          # http://127.0.0.1:8791

# terminal 2
python3 lab/attack_chain.py
```

No dependencies, no network calls, no real customer data.

## What the chain proves

| Step | Finding |
| --- | --- |
| Activation JWT carries the plaintext password + code | C19 |
| Activation succeeds using the leaked code, no SMS | C19 |
| Signup accepts a password that activation rejects | C22 |
| 30 wrong logins, then the right one - nothing blocked | C12 |
| `/me` returns the password hash, BVN and ID document | C20 |
| Uploaded KYC document readable with no auth, cached publicly | C21 |
| Registration and forgot-password reveal which accounts exist | C2 |
| No X-Frame-Options / CSP / nosniff / Referrer-Policy | C10 |
| CORS advertises every method | C11 |
| 404 echoes the requested route | C13 |
