# GoodFood Support System

A small full-stack customer-support chat demo. The browser UI sends a message to a Spring Boot API, which forwards the conversation to an OpenAI-compatible model endpoint hosted by OpenRouter. The assistant is prompted to answer GoodFood food-ordering and support questions.

> **Scope:** This repository contains a chat interface and model-backed reply endpoint. It does not connect to GoodFood orders, delivery tracking, payment processing, refund systems, customer accounts, or a persistent database. Replies are generated text and are not verified against operational records.

## Contents

- [Features](#features)
- [Technology stack](#technology-stack)
- [Requirements](#requirements)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Configuration](#configuration)
- [Run locally](#run-locally)
- [API reference](#api-reference)
- [Conversation and authentication behavior](#conversation-and-authentication-behavior)
- [Database](#database)
- [Build and deployment](#build-and-deployment)
- [Development notes](#development-notes)

## Features

- React chat page with suggested prompts, a message composer, a typing indicator, and request error messages.
- Enter sends a message; Shift+Enter inserts a newline.
- New conversation resets the visible browser conversation.
- Spring Boot `POST /api/chat` endpoint.
- Spring AI `ChatClient` configured for OpenRouter's OpenAI-compatible API and the model `nvidia/nemotron-3-ultra-550b-a55b:free`.
- A system prompt instructs the model to respond politely about GoodFood support and avoid fabricating order or refund information.

The prompt is guidance to the language model, not an enforcement layer or a connection to live customer-support data.

## Technology stack

| Area | Implementation |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 8 |
| Backend | Java 25, Spring Boot 4.2, Spring MVC |
| Model integration | Spring AI OpenAI starter 2.1.0, OpenRouter API |
| Frontend checks | TypeScript project build and Oxlint |
| Backend build | Maven Wrapper |

The checked-in frontend lockfile is `frontend/package-lock.json`. Maven dependencies are declared in `backend/pom.xml`.

## Requirements

- Git
- Java Development Kit 25 (the Maven project sets `java.version` to `25`)
- Node.js and npm (use a Node release compatible with Vite 8; the lockfile was generated with npm)
- Network access to install npm/Maven dependencies and call OpenRouter
- An OpenRouter API key

No separate Maven installation is needed when using the checked-in wrapper scripts.

## Architecture

```mermaid
flowchart LR
    Browser[React + TypeScript UI<br/>Vite development server :5173]
    API[Spring MVC API<br/>Spring Boot :8080]
    Service[ChatService<br/>conversation history + system prompt]
    Provider[OpenRouter<br/>OpenAI-compatible chat API]
    Model[Configured model<br/>nvidia/nemotron-3-ultra-550b-a55b:free]

    Browser -->|POST /api/chat<br/>JSON string| API
    API --> Service
    Service -->|Spring AI ChatClient| Provider
    Provider --> Model
    Model -->|generated reply| Provider
    Provider --> Service
    Service --> API
    API -->|text reply| Browser
```

### Frontend request flow

```mermaid
sequenceDiagram
    actor User
    participant App as React App
    participant Client as chat.ts
    participant API as Spring ChatController
    participant Service as ChatService
    participant AI as OpenRouter model API

    User->>App: Submit a message
    App->>App: Add user message to local state
    App->>Client: sendChatMessage(message)
    Client->>API: POST /api/chat (JSON string)
    API->>Service: chat(message)
    Service->>AI: prompt + conversation history
    AI-->>Service: generated answer
    Service-->>API: answer string
    API-->>Client: text response
    Client-->>App: answer
    App->>App: Add assistant message to local state
```

## Project structure

```text
.
├── PROJECT_README.md                 # This project guide (root README.md is separate)
├── backend/
│   ├── pom.xml                       # Java version, Spring and Spring AI dependencies
│   ├── mvnw                          # Unix Maven Wrapper launcher
│   ├── mvnw.cmd                      # Windows Maven Wrapper launcher
│   └── src/
│       ├── main/java/com/example/fde_demo/
│       │   ├── FdeDemoApplication.java
│       │   ├── controller/ChatController.java
│       │   └── service/ChatService.java
│       ├── main/resources/application.properties
│       └── test/java/com/example/fde_demo/FdeDemoApplicationTests.java
└── frontend/
    ├── package.json                  # npm scripts and frontend dependencies
    ├── package-lock.json
    ├── vite.config.ts
    ├── index.html
    ├── public/                       # Static icons and favicon
    └── src/
        ├── main.tsx                  # React entry point
        ├── App.tsx                   # Chat state and message submission
        ├── App.css                   # Chat layout and responsive styles
        ├── index.css                 # Global styles and design tokens
        ├── services/chat.ts           # HTTP call to the backend
        ├── types/chat.ts              # Frontend message types
        ├── components/                # Composer, messages, sidebar, icons
        └── assets/                    # Imported static assets
```

Generated directories such as `frontend/node_modules`, `frontend/dist`, and `backend/target` are excluded from version control.

## Configuration

The backend reads the API key from an environment variable. Set it in the shell before launching Spring Boot:

```bash
export OPENROUTER_API_KEY="your-openrouter-api-key"
```

PowerShell equivalent:

```powershell
$env:OPENROUTER_API_KEY = "your-openrouter-api-key"
```

| Setting | Location | Default / meaning |
| --- | --- | --- |
| `OPENROUTER_API_KEY` | Environment; referenced by `application.properties` | Required for model requests; no default value |
| `spring.ai.openai.base-url` | `backend/src/main/resources/application.properties` | `https://openrouter.ai/api/v1` |
| `spring.ai.openai.chat.options.model` | Same properties file | `nvidia/nemotron-3-ultra-550b-a55b:free` |
| Backend port | Spring Boot default | `8080` |
| Frontend API URL | `frontend/src/services/chat.ts` | Hard-coded as `http://localhost:8080` |
| Allowed browser origin | `ChatController.java` | `http://localhost:5173` only |

There is no frontend `.env`-based API URL or backend CORS environment override in the current implementation. For a different deployment hostname, update the frontend URL and the controller's allowed origin (or provide an equivalent deployment configuration) before serving the app.

## Run locally

Open two terminals from the repository root.

### 1. Start the backend

```bash
cd backend
export OPENROUTER_API_KEY="your-openrouter-api-key"
./mvnw spring-boot:run
```

On Windows, run `mvnw.cmd spring-boot:run` and set the PowerShell environment variable as shown above. The API starts on `http://localhost:8080` by default.

### 2. Start the frontend

```bash
cd frontend
npm ci
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`). The backend's CORS configuration allows that origin. Chat requests require the backend and a valid OpenRouter key to be available.

### Frontend commands

Run from `frontend/`:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Run TypeScript project build checks, then create `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint |

### Backend commands

Run from `backend/`:

| Command | Purpose |
| --- | --- |
| `./mvnw spring-boot:run` | Run the application |
| `./mvnw test` | Run the backend test suite |
| `./mvnw package` | Compile, test, and package the application |

The repository currently contains one Spring context-load test. No frontend test script or frontend test suite is configured.

## API reference

### `POST /api/chat`

Accepts a JSON string as the request body and returns the assistant reply as plain text. The endpoint is mapped in `ChatController` and currently has no authentication, validation contract, or documented custom error mapping.

**Request**

```http
POST /api/chat HTTP/1.1
Host: localhost:8080
Content-Type: application/json

"Where is my order?"
```

Equivalent `curl` request:

```bash
curl --fail-with-body \
  -H 'Content-Type: application/json' \
  -d '"Where is my order?"' \
  http://localhost:8080/api/chat
```

**Response**

On success, Spring MVC returns the controller's `String` as text (typically `text/plain`):

```text
I understand your concern. I can help you with your order. Could you share the order details available in your GoodFood app? Please do not include passwords or verification codes.
```

The wording above is illustrative; the actual response is generated by the configured model and is not guaranteed to match this example. The frontend reads the body with `response.text()` and displays a generic error when the request fails or the response is empty.

### Request lifecycle

```mermaid
flowchart TD
    A[Browser sends JSON string] --> B{POST /api/chat}
    B -->|Allowed browser origin| C[ChatController]
    C --> D[ChatService appends user message]
    D --> E[Spring AI ChatClient adds system prompt and history]
    E --> F[OpenRouter model request]
    F --> G[Assistant response]
    G --> H[ChatService appends assistant message]
    H --> I[Controller returns response text]
    I --> J[Browser displays response]
```

Only the chat route is implemented. There are no health, login, order, refund, or conversation-management routes in the source tree.

## Conversation and authentication behavior

### Conversation state

The browser keeps displayed messages in React component state. The backend separately holds `conversationHistory` in a field on the singleton `ChatService` instance. Each API request adds a user message, sends the accumulated history to the model, and adds the assistant response.

The backend history is in-memory only: it is lost on process restart and is not keyed by browser, user, or conversation. Consequently, requests from multiple clients can share the same history, and the frontend's **Start a conversation** button clears only that browser's visible state; it does not reset backend history. The current implementation should therefore be treated as a demo rather than an isolated or production conversation service.

### Authentication and authorization

No user authentication or authorization flow is implemented. The browser calls the chat endpoint directly without a session, bearer token, or user identity. The `OPENROUTER_API_KEY` is used server-side for model-provider access and is not sent by the frontend. CORS permits the configured local frontend origin; CORS is a browser cross-origin policy and does not authenticate callers.

## Database

There is no database schema or database configuration in this repository. The POM does not include a database driver or Spring Data dependency, and no entities, repositories, migrations, or schema files are present. Conversation history is held in process memory as described above, so it does not persist across restarts.

## Build and deployment

No Dockerfile, Compose file, CI pipeline, cloud manifest, or production deployment configuration is included. The repository provides local build commands only.

### Create build artifacts

```bash
# Frontend static assets
cd frontend
npm ci
npm run build
# Output: frontend/dist/

# Backend executable JAR
cd ../backend
export OPENROUTER_API_KEY="your-openrouter-api-key"
./mvnw package
# Output: backend/target/fde-demo-0.0.1-SNAPSHOT.jar
```

The packaged backend can be launched with:

```bash
OPENROUTER_API_KEY="your-openrouter-api-key" \
  java -jar backend/target/fde-demo-0.0.1-SNAPSHOT.jar
```

For hosting, serve the frontend's `dist/` files with a static web server and run the backend as a Java 25 application. Configure the frontend's API base URL and the backend CORS allowed origin for the deployed domains. Keep `OPENROUTER_API_KEY` in the backend runtime's secret configuration; do not place it in frontend code or static assets. No specific hosting provider or reverse-proxy setup is prescribed by this repository.

## Development notes

- Keep model credentials on the server. The frontend contains no provider key.
- The system prompt says not to invent order or refund details, but this app does not verify claims against GoodFood systems.
- The backend stores all users' messages in one unbounded in-memory history list. Scope, retention, and concurrency controls are not implemented.
- `spring-boot-starter-thymeleaf` and its test starter are declared, but the checked-in application has no Thymeleaf templates or controller view usage.
- `frontend/src/index.css` imports DM Sans and Manrope from Google Fonts, so those fonts require network access; CSS declares fallback fonts.
- The app's title and description are set in `frontend/index.html`.

