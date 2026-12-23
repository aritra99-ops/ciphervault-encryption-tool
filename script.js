
const $ = id => document.getElementById(id);

const algorithm = $("algorithm");
const inputText = $("inputText");
const outputText = $("outputText");
const key = $("key");
const publicKey = $("publicKey");
const privateKey = $("privateKey");
const status = $("status");

const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: true });

// Display application messages
function showStatus(message, error = false) {
    status.textContent = message;
    status.classList.toggle("error", error);
}

// Convert binary data to Base64
function toBase64(data) {
    return btoa(
        Array.from(new Uint8Array(data),
            byte => String.fromCharCode(byte)).join("")
    );
}

// Convert Base64 to binary data
function fromBase64(text) {
    return Uint8Array.from(
        atob(text.trim()),
        char => char.charCodeAt(0)
    );
}

// Generate cryptographically secure random bytes
function randomBytes(length) {
    return crypto.getRandomValues(
        new Uint8Array(length)
    );
}

// Convert bytes to hexadecimal
function toHex(bytes) {
    return Array.from(bytes, byte =>
        byte.toString(16).padStart(2, "0")
    ).join("");
}

// Update algorithm-specific interface
function updateAlgorithm() {
    const selected = algorithm.value;

    const descriptions = {
        AES: "AES-256-GCM provides authenticated encryption using a 256-bit key.",
        DES: "Warning: DES is obsolete and insecure. Use only for educational demonstrations.",
        RSA: "RSA-2048 uses a public key for encryption and a private key for decryption."
    };

    $("algorithmInfo").textContent =
        descriptions[selected];

    $("rsaKeys").hidden = selected !== "RSA";

    key.hidden = selected === "RSA";
    key.disabled = selected === "RSA";

    document.querySelector('label[for="key"]')
        .textContent = selected === "RSA"
            ? "RSA Key Pair"
            : "Encryption Key";

    key.placeholder = selected === "AES"
        ? "64 hexadecimal characters"
        : "16 hexadecimal characters";

    $("generateKey").textContent =
        selected === "RSA"
            ? "Generate Key Pair"
            : "Generate Key";

    outputText.value = "";
    showStatus("");
}

algorithm.addEventListener("change", () => {
    key.value = "";
    updateAlgorithm();
});

// Generate encryption keys
$("generateKey").addEventListener("click", async () => {
    const selected = algorithm.value;

    try {
        $("generateKey").disabled = true;
        showStatus("Generating key...");

        if (selected === "AES") {
            key.value = toHex(randomBytes(32));

        } else if (selected === "DES") {
            key.value = toHex(randomBytes(8));

        } else {
            const pair = await crypto.subtle.generateKey(
                {
                    name: "RSA-OAEP",
                    modulusLength: 2048,
                    publicExponent:
                        new Uint8Array([1, 0, 1]),
                    hash: "SHA-256"
                },
                true,
                ["encrypt", "decrypt"]
            );

            publicKey.value = toBase64(
                await crypto.subtle.exportKey(
                    "spki", pair.publicKey
                )
            );

            privateKey.value = toBase64(
                await crypto.subtle.exportKey(
                    "pkcs8", pair.privateKey
                )
            );
        }

        showStatus("Key generated successfully.");

    } catch (error) {
        showStatus(error.message, true);
    } finally {
        $("generateKey").disabled = false;
    }
});

// Validate and import AES key
async function getAESKey() {
    const value = key.value.trim();

    if (!/^[0-9a-fA-F]{64}$/.test(value)) {
        throw new Error(
            "Generate or enter a valid 256-bit hexadecimal key."
        );
    }

    const bytes = Uint8Array.from(
        value.match(/.{2}/g),
        hex => parseInt(hex, 16)
    );

    return crypto.subtle.importKey(
        "raw",
        bytes,
        { name: "AES-GCM" },
        false,
        ["encrypt", "decrypt"]
    );
}

// AES-256-GCM encryption
async function encryptAES(text) {
    const aesKey = await getAESKey();
    const iv = randomBytes(12);

    const encrypted = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        aesKey,
        encoder.encode(text)
    );

    const result = new Uint8Array(
        iv.length + encrypted.byteLength
    );

    result.set(iv, 0);
    result.set(new Uint8Array(encrypted), iv.length);

    return toBase64(result);
}

// AES-256-GCM decryption
async function decryptAES(text) {
    const aesKey = await getAESKey();
    const data = fromBase64(text);

    if (data.length < 28) {
        throw new Error("Invalid AES ciphertext.");
    }

    const iv = data.slice(0, 12);
    const ciphertext = data.slice(12);

    const decrypted = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv },
        aesKey,
        ciphertext
    );

    return decoder.decode(decrypted);
}

// Validate DES key
function getDESKey() {
    if (typeof CryptoJS === "undefined") {
        throw new Error(
            "DES library could not load. Check your internet connection."
        );
    }

    if (!/^[0-9a-fA-F]{16}$/.test(key.value.trim())) {
        throw new Error(
            "Generate or enter a valid 16-character hexadecimal DES key."
        );
    }

    return CryptoJS.enc.Hex.parse(key.value.trim());
}

// DES encryption - educational use only
function encryptDES(text) {
    const desKey = getDESKey();
    const iv = CryptoJS.enc.Hex.parse(
        toHex(randomBytes(8))
    );

    const encrypted = CryptoJS.DES.encrypt(
        text,
        desKey,
        {
            iv,
            mode: CryptoJS.mode.CBC,
            padding: CryptoJS.pad.Pkcs7
        }
    );

    return iv.toString(CryptoJS.enc.Hex)
        + ":" + encrypted.ciphertext.toString(
            CryptoJS.enc.Base64
        );
}

// DES decryption - educational use only
function decryptDES(text) {
    const desKey = getDESKey();
    const parts = text.trim().split(":");

    if (
        parts.length !== 2 ||
        !/^[0-9a-fA-F]{16}$/.test(parts[0]) ||
        !parts[1]
    ) {
        throw new Error("Invalid DES ciphertext.");
    }

    const iv = CryptoJS.enc.Hex.parse(parts[0]);

    const ciphertext = CryptoJS.enc.Base64.parse(
        parts[1]
    );

    if (
        ciphertext.sigBytes < 8 ||
        ciphertext.sigBytes % 8 !== 0
    ) {
        throw new Error("Invalid DES ciphertext length.");
    }

    const decrypted = CryptoJS.DES.decrypt(
        CryptoJS.lib.CipherParams.create({
            ciphertext
        }),
        desKey,
        {
            iv,
            mode: CryptoJS.mode.CBC,
            padding: CryptoJS.pad.Pkcs7
        }
    );

    const result = decrypted.toString(
        CryptoJS.enc.Utf8
    );

    if (!result) {
        throw new Error(
            "Decryption failed. Check the key and ciphertext."
        );
    }

    return result;
}

// RSA-2048 encryption
async function encryptRSA(text) {
    const data = encoder.encode(text);

    if (data.length > 190) {
        throw new Error(
            "RSA supports a maximum of 190 UTF-8 bytes in this implementation."
        );
    }

    if (!publicKey.value.trim()) {
        throw new Error("Generate or enter a public key.");
    }

    const importedKey = await crypto.subtle.importKey(
        "spki",
        fromBase64(publicKey.value),
        {
            name: "RSA-OAEP",
            hash: "SHA-256"
        },
        false,
        ["encrypt"]
    );

    const encrypted = await crypto.subtle.encrypt(
        { name: "RSA-OAEP" },
        importedKey,
        data
    );

    return toBase64(encrypted);
}

// RSA-2048 decryption
async function decryptRSA(text) {
    if (!privateKey.value.trim()) {
        throw new Error("Generate or enter a private key.");
    }

    const importedKey = await crypto.subtle.importKey(
        "pkcs8",
        fromBase64(privateKey.value),
        {
            name: "RSA-OAEP",
            hash: "SHA-256"
        },
        false,
        ["decrypt"]
    );

    const decrypted = await crypto.subtle.decrypt(
        { name: "RSA-OAEP" },
        importedKey,
        fromBase64(text)
    );

    return decoder.decode(decrypted);
}

// Handle encryption and decryption
async function processText(encrypt) {
    outputText.value = "";

    if (!inputText.value.length) {
        showStatus("Please enter some text.", true);
        return;
    }

    const selected = algorithm.value;
    const text = inputText.value;

    $("encryptBtn").disabled = true;
    $("decryptBtn").disabled = true;

    try {
        showStatus("Processing...");

        let result;

        if (selected === "AES") {
            result = encrypt
                ? await encryptAES(text)
                : await decryptAES(text);

        } else if (selected === "DES") {
            result = encrypt
                ? encryptDES(text)
                : decryptDES(text);

        } else {
            result = encrypt
                ? await encryptRSA(text)
                : await decryptRSA(text);
        }

        outputText.value = result;

        showStatus(
            encrypt
                ? "Encryption completed successfully."
                : "Decryption completed successfully."
        );

    } catch (error) {
        showStatus(
            error.name === "OperationError"
                ? "Operation failed. Check your key and input."
                : error.message,
            true
        );
    } finally {
        $("encryptBtn").disabled = false;
        $("decryptBtn").disabled = false;
    }
}

// Encrypt button
$("encryptBtn").addEventListener("click", () => {
    processText(true);
});

// Decrypt button
$("decryptBtn").addEventListener("click", () => {
    processText(false);
});

// Copy output
$("copyBtn").addEventListener("click", async () => {
    if (!outputText.value) {
        showStatus("No output available to copy.", true);
        return;
    }

    try {
        await navigator.clipboard.writeText(
            outputText.value
        );

        showStatus("Output copied to clipboard.");

    } catch (error) {
        showStatus(
            "Unable to copy. Please copy manually.",
            true
        );
    }
});

// Clear application fields
$("clearBtn").addEventListener("click", () => {
    inputText.value = "";
    outputText.value = "";
    key.value = "";
    publicKey.value = "";
    privateKey.value = "";

    showStatus("All fields cleared.");
});

// Initialize application
updateAlgorithm();
