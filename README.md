# CipherVault — Text Encryption & Decryption

CipherVault is a browser-based cryptography tool designed to demonstrate text encryption and decryption using symmetric and asymmetric encryption algorithms.

Developed as part of the Pinnacle Labs Cybersecurity Internship Program, December 2026.

## Features

- AES-256-GCM encryption and decryption
- DES encryption and decryption for educational purposes
- RSA-2048 public and private key cryptography
- Automatic key generation
- Copy output functionality
- Client-side cryptographic operations
- Clean, dark-themed user interface

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Web Crypto API
- CryptoJS

## Supported Algorithms

| Algorithm | Type | Key Size |
|-----------|------|----------|
| AES | Symmetric | 256-bit |
| DES | Symmetric | 56-bit effective |
| RSA | Asymmetric | 2048-bit |

## How to Use

1. Select an encryption algorithm.
2. Enter the message to encrypt.
3. Generate an encryption key or RSA key pair.
4. Click Encrypt to generate ciphertext.
5. Copy the encrypted output into the input field.
6. Click Decrypt using the corresponding key.

## Run Locally

Download or clone the repository, open the project folder in a terminal, and run:

```bash
python3 -m http.server 8001 --bind 127.0.0.1
```

Open http://localhost:8001 in your browser.

## Project Structure

```text
ciphervault/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Security Note

CipherVault is an educational project and has not undergone a professional security audit. DES is obsolete and should not be used to protect sensitive information. Never share private keys or confidential data.

## Developer

**Aritra Mandal**

B.Tech — Computer Science and Engineering

Cybersecurity Intern | Pinnacle Labs

GitHub: https://github.com/aritra99-ops

## Acknowledgement

Pinnacle Labs Cybersecurity Internship Program, 2026.
