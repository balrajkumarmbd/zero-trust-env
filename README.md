# zero-trust-env

Lock it down! 🔒

`zero-trust-env` reads your `.env` file and encrypts the values using AES-256 (via Node's native `crypto` module). Save your secrets to `.env.encrypted` and safely store them.

## Getting Started

Encrypt your file:
```bash
npx zero-trust-env encrypt .env -p "super-secret-password"
```

Decrypt your file:
```bash
npx zero-trust-env decrypt .env.encrypted -p "super-secret-password"
```

Stay safe out there!
