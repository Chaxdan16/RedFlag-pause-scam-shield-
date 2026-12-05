# SCAMGUARD AI

**Fraud Shield — Fighting AI-Powered Scams (APPROACH Stage)**

SCAMGUARD AI is a modern, accessible cybersecurity web application designed to help everyday users—especially elderly family members and students—detect suspicious **SMS and WhatsApp messages** during the **approach stage**, before they tap malicious links, reveal one-time passcodes (OTPs), or send money.

---

## Key Capabilities

1. **Real-Time AI Message Inspection**: Analyzes pasted SMS, WhatsApp, or chat messages using the Gemini API (`gemini-4-hydrogen`) via a secure server-side endpoint.
2. **6-Point Threat Signal Breakdown**:
   - **Suspicious Language** (bait phrasing, manipulation, unnatural pressure)
   - **Urgency & Pressure** (artificial deadlines or threats of account closure)
   - **Impersonation** (fake banks, couriers, recruiters, officials, or relatives)
   - **OTP or Code Requests** (attempts to harvest verification codes or PINs)
   - **Payment Demands** (urgent transfers, starter fees, gift cards, or crypto)
   - **Suspicious URLs** (shortened links, lookalike brand domains, untrusted TLDs)
3. **Clear Risk Classification**: Categorizes each message as **LOW**, **MEDIUM**, or **HIGH** risk with an icon + explicit label.
4. **Interactive Phrase Highlighter**: Highlights exact suspicious phrases inside the original message and explains why each phrase is a red flag.
5. **Immediate Safety Actions**: Gives plain-language, step-by-step guidance on what to do next.
6. **Curated Sample Library**: Includes 6 realistic SMS and WhatsApp test scenarios (bank OTP phishing, family emergency transfer scam, parcel fee trap, remote job deposit, login notice, and a safe clinic reminder).

---

## Architecture & Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Backend**: Node.js + Express (`server.ts`)
- **AI Engine**: `@google/genai` SDK (`gemini-4-hydrogen`) with strict JSON schema output
- **Testing**: Built-in `node:test` unit tests for input validation, segment highlighting, and payload normalization (`src/utils/scamAnalysis.test.ts`)

---

## Privacy & Responsible AI Notice

- **Server-Side API Key**: `GEMINI_API_KEY` stays strictly on the Node.js server and is never exposed to the browser.
- **Zero Credential Collection**: SCAMGUARD AI never asks users for passwords, OTPs, PINs, or banking credentials.
- **Estimates, Not Guarantees**: AI risk classifications are decision-support estimates designed to help users pause and verify—not absolute guarantees. Always confirm sensitive requests directly through an official app or trusted phone number.

---

## Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables (copy `.env.example` to `.env` and set `GEMINI_API_KEY`):
   ```bash
   GEMINI_API_KEY="your-api-key"
   ```
3. Run unit tests:
   ```bash
   npx --yes tsx --test src/utils/scamAnalysis.test.ts
   ```
4. Start the development server on port `3000`:
   ```bash
   npm run dev
   ```
5. Build for production:
   ```bash
   npm run build
   npm start
   ```
