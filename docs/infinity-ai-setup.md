# InΦnity AI setup

InΦnity AI answers platform questions through the Google Gemini API. The key stays on the server. Chat is not stored in a database. The assistant does not call OpenAI.

The default model, `gemini-3.5-flash-lite`, is listed with free input and output tokens on the Gemini Developer API free tier. Free-tier limits still apply. A paid Gemini model, or use past those limits, can be billed by Google.

## 1. Create an API key

1. Sign in at [Google AI Studio](https://aistudio.google.com/apikey).
2. Create an API key for the Google project you want to use.
3. Copy it once. Do not commit it.

## 2. Configure the key

Copy the placeholders in `.env.example` into `.env.local` if they are not already there:

```
GEMINI_API_KEY=your_actual_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

`.env.local` is ignored by Git (`.env*.local` and `.env.*`, with `.env.example` as the only exception).

`GEMINI_API_KEY` must not use a `NEXT_PUBLIC_` prefix. The browser never receives the key. `OPENAI_API_KEY` is not used.

## 3. Choose a model

`GEMINI_MODEL` is optional. When it is empty, the server uses `gemini-3.5-flash-lite`.

Change the value in `.env.local` and restart the dev server. You do not need to edit source code. Use a text model that the same Gemini project can access, and prefer a model Google marks as free if you want to avoid charges.

## 4. Start the app

```
npm run dev
```

Open http://localhost:3000. The InΦnity AI launcher is at the bottom-right of public pages and workspaces.

## 5. Test the chatbot

- Open the launcher and send “What is InΦnity?”
- Try a suggested prompt.
- Open a workspace page and ask where you are.
- Start a new conversation and confirm the previous messages are gone.

The header says **Configured** only after the server reports that a Gemini key is present. It does not say the model is online.

## 6. Missing or rejected credentials

If `GEMINI_API_KEY` is empty, chat replies:

“InΦnity AI is not configured yet. Please contact the platform administrator.”

If Gemini rejects the key, chat replies:

“InΦnity AI could not authenticate with the AI service. Please contact the platform administrator.”

A permission failure says the service could not be used. A missing model says the configured model is unavailable. A provider timeout asks the person to try again. A provider rate limit asks them to wait. An exhausted free-tier quota says the AI service has no remaining quota. None of these messages include the key or the provider’s raw error.

Restart `npm run dev` after changing `.env.local`. The server never switches to a paid model on its own. `GEMINI_MODEL` stays `gemini-3.5-flash-lite` unless you change it.

The Gemini client makes one attempt, and one more only when that attempt fails before any text with a connection or timeout error. It does not use the SDK’s default of five automatic retries, so a slow or failed provider call is not hidden behind a long backoff. A successful local call still waited on Gemini itself: one stream opened in about 1.1 seconds and another in about 14.3 seconds before the first token. That variation is the provider, not a queue in this app. Authentication, permission, quota, and missing-model errors are not retried. A temporary connection error, timeout, or provider rate limit can be sent again with **Try again**. A provider rate limit also waits for the `Retry-After` time before another send is accepted. That button sends the same question once. It does not loop.

If the reply stops after some text, that text stays on screen with “Reply interrupted before it finished.” Closing the panel or starting a new conversation stops the request. A stopped reply is not shown as a completed answer. The conversation is kept in memory for the open page only and is not written to browser storage.

## 7. Usage and spending

Review usage and limits in Google AI Studio. Free-tier models are not a substitute for a paid quota: when the project is out of free-tier quota, the chat says the AI service has no remaining quota. This app limits each browser to 10 chat requests a minute in the current server process, caps message length, and asks the model for a short reply. That limit is not distributed production protection.

## 8. Change the model later

Set `GEMINI_MODEL` in `.env.local` and restart the server. Leave the key itself only in `.env.local`.
