# 💬 TARS Live Chat App

A full-stack, **real-time chat application** built with Next.js 16, Convex, and Clerk — supporting direct messages, group conversations, emoji reactions, typing indicators, read receipts, and online presence tracking.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔐 Authentication | Secure sign-up/sign-in via **Clerk** (Google, GitHub, Email) |
| 💬 Direct Messages | One-on-one conversations with any user |
| 👥 Group Chats | Create named group conversations with multiple members |
| ⚡ Real-Time | Powered by **Convex** — all updates sync instantly without polling |
| 😀 Emoji Reactions | React to any message with any emoji |
| ✍️ Typing Indicators | Live "is typing…" indicator per conversation |
| 📖 Read Receipts | Track unread message counts per conversation |
| 🟢 Online Presence | See who is online in real-time |
| 🗑️ Message Deletion | Soft-delete messages (content is hidden, not removed from DB) |
| 📱 Responsive Design | Mobile-first sidebar + chat layout |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | [Next.js 16](https://nextjs.org/) (App Router) |
| **Language** | TypeScript |
| **Backend / DB** | [Convex](https://convex.dev/) (reactive database + serverless functions) |
| **Auth** | [Clerk](https://clerk.com/) |
| **Styling** | Tailwind CSS v4 + `tw-animate-css` |
| **UI Components** | [shadcn/ui](https://ui.shadcn.com/) + Radix UI primitives |
| **Icons** | Lucide React |
| **Date Utils** | date-fns |
| **Webhook Verification** | svix |
| **Deployment** | [Vercel](https://vercel.com/) |

---

## 🗺️ System Design Architecture

The diagram below shows how the major components interact with each other.

```mermaid
flowchart TD
    Browser["🌐 Browser / Client\n(Next.js 16 App Router)"]

    subgraph Frontend["Frontend Layer"]
        LandingPage["🏠 Landing Page\napp/page.tsx"]
        ChatLayout["💬 Chat Layout\nChatLayout.tsx"]
        Sidebar["📋 Sidebar\nSidebar.tsx"]
        ChatArea["📨 Chat Area\nChatArea.tsx"]
        SyncUser["🔄 SyncUser\nSyncUser.tsx"]
    end

    subgraph Auth["Authentication — Clerk"]
        ClerkProvider["ClerkProvider\n(app/layout.tsx)"]
        Middleware["Middleware\n(src/middleware.ts)\nRoute Protection"]
        WebhookAPI["Clerk Webhook\n/api/webhooks/clerk\nuser.created / user.updated"]
    end

    subgraph Convex["Convex — Backend + Database"]
        ConvexProvider["ConvexClientProvider\n(app/ConvexClientProvider.tsx)"]
        
        subgraph Mutations["Serverless Mutations"]
            MutUsers["users.ts\nwebhookStore, setOnline"]
            MutConvs["conversations.ts\ncreateGroup, createDirect"]
            MutMsgs["messages.ts\nsendMessage, deleteMessage"]
            MutReact["reactions.ts\ntoggleReaction"]
            MutTyping["typing.ts\nsetTyping"]
            MutRead["read.ts\nmarkRead"]
            MutUnread["unread.ts\ngetUnreadCount"]
        end

        subgraph DB["Convex Database Tables"]
            TUsers[("users\n─────────────\ntokenIdentifier\nname / email / image\nisOnline / lastSeen")]
            TConvs[("conversations\n─────────────\nisGroup / name\nlastMessageId")]
            TMembers[("conversationMembers\n─────────────\nconversationId\nuserId\nlastReadMessageId")]
            TMessages[("messages\n─────────────\nconversationId\nsenderId\ncontent\nisDeleted")]
            TTyping[("typingIndicators\n─────────────\nconversationId\nuserId\nisTyping")]
            TReactions[("reactions\n─────────────\nmessageId\nuserId\nemoji")]
        end
    end

    ClerkDashboard["☁️ Clerk Dashboard\n(User Management)"]
    Vercel["▲ Vercel\n(Hosting / Edge)"]

    %% Auth flow
    Browser --> ClerkProvider
    ClerkProvider --> Middleware
    Middleware -->|"Protected Routes"| Frontend
    ClerkDashboard -->|"Webhook (svix signed)"| WebhookAPI
    WebhookAPI -->|"fetchMutation"| MutUsers

    %% Frontend ↔ Convex
    Frontend --> ConvexProvider
    SyncUser -->|"useQuery / useMutation"| MutUsers
    Sidebar -->|"useQuery"| MutConvs
    Sidebar -->|"useQuery"| MutUnread
    ChatArea -->|"useQuery"| MutMsgs
    ChatArea -->|"useMutation"| MutReact
    ChatArea -->|"useMutation"| MutTyping
    ChatArea -->|"useMutation"| MutRead

    %% Mutations ↔ DB
    MutUsers <-->|"read/write"| TUsers
    MutConvs <-->|"read/write"| TConvs
    MutConvs <-->|"read/write"| TMembers
    MutMsgs <-->|"read/write"| TMessages
    MutMsgs <-->|"read/write"| TMembers
    MutReact <-->|"read/write"| TReactions
    MutTyping <-->|"read/write"| TTyping
    MutRead <-->|"read/write"| TMembers
    MutUnread <-->|"read"| TMessages
    MutUnread <-->|"read"| TMembers

    %% Deployment
    Frontend -->|"SSR / Edge"| Vercel

    %% Styling
    classDef frontendStyle fill:#1e3a5f,stroke:#4a9eff,color:#e0f0ff
    classDef authStyle fill:#3a1e5f,stroke:#9a4aff,color:#f0e0ff
    classDef convexStyle fill:#1e5f3a,stroke:#4aff9a,color:#e0fff0
    classDef dbStyle fill:#1a3a2a,stroke:#2aff7a,color:#c0ffe0
    classDef externalStyle fill:#3a3a1e,stroke:#ffdd4a,color:#fff8e0

    class LandingPage,ChatLayout,Sidebar,ChatArea,SyncUser frontendStyle
    class ClerkProvider,Middleware,WebhookAPI authStyle
    class ConvexProvider,MutUsers,MutConvs,MutMsgs,MutReact,MutTyping,MutRead,MutUnread convexStyle
    class TUsers,TConvs,TMembers,TMessages,TTyping,TReactions dbStyle
    class ClerkDashboard,Vercel externalStyle
```

---

## 📂 Project Structure

```
live-chat-app/
├── convex/                    # Convex backend (serverless functions + schema)
│   ├── schema.ts              # DB schema: users, conversations, messages, etc.
│   ├── users.ts               # User mutations & queries
│   ├── conversations.ts       # Create / list conversations
│   ├── messages.ts            # Send / delete / fetch messages
│   ├── reactions.ts           # Toggle emoji reactions
│   ├── typing.ts              # Typing indicator mutations
│   ├── read.ts                # Mark messages as read
│   ├── unread.ts              # Unread count queries
│   └── auth.config.ts         # Convex Clerk auth config
│
├── src/
│   ├── app/
│   │   ├── layout.tsx         # Root layout (ClerkProvider + ConvexProvider)
│   │   ├── page.tsx           # Landing / marketing page
│   │   ├── ConvexClientProvider.tsx
│   │   ├── SyncUser.tsx       # Syncs Clerk user → Convex on login
│   │   ├── globals.css
│   │   ├── chat/              # Protected chat route
│   │   └── api/webhooks/clerk/route.ts  # Clerk webhook handler
│   │
│   ├── components/
│   │   ├── chat/
│   │   │   ├── ChatLayout.tsx # Sidebar + ChatArea split layout
│   │   │   ├── Sidebar.tsx    # Conversation list, search, create chat
│   │   │   └── ChatArea.tsx   # Message feed, input, reactions, typing
│   │   └── ui/                # shadcn/ui primitives
│   │
│   ├── hooks/                 # Custom React hooks
│   ├── lib/                   # Utility functions (cn, etc.)
│   └── middleware.ts          # Clerk route protection
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- A [Clerk](https://clerk.com/) account
- A [Convex](https://convex.dev/) account

### 1. Clone & Install

```bash
git clone https://github.com/your-username/live-chat-app.git
cd live-chat-app
npm install
```

### 2. Set Up Environment Variables

Create a `.env.local` file in the root:

```env
# Convex
CONVEX_DEPLOYMENT=your-convex-deployment-url
NEXT_PUBLIC_CONVEX_URL=https://your-deployment.convex.cloud

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
CLERK_WEBHOOK_SECRET=whsec_...
CLERK_ISSUER_URL=https://your-clerk-issuer.clerk.accounts.dev

# Clerk redirect URLs
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
```

### 3. Configure Clerk Webhook

In the Clerk Dashboard, create a webhook endpoint pointing to:
```
https://your-domain.com/api/webhooks/clerk
```
Subscribe to `user.created` and `user.updated` events. Copy the **Signing Secret** into `CLERK_WEBHOOK_SECRET`.

### 4. Run the Development Servers

```bash
# Terminal 1 — Convex backend
npx convex dev

# Terminal 2 — Next.js frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔑 Key Design Decisions

### Convex as the Real-Time Backend
Convex replaces a traditional REST API + WebSocket setup. All Convex queries (`useQuery`) automatically re-run and push updates to the client whenever the underlying data changes — enabling true real-time functionality with zero manual WebSocket management.

### Clerk Webhook → Convex Sync
When a user signs up or updates their profile in Clerk, a signed webhook (verified via **svix**) fires to `/api/webhooks/clerk/route.ts`, which calls a Convex server-side mutation (`fetchMutation`) to persist the user in the Convex `users` table. This keeps auth and data layers in sync.

### Soft Delete for Messages
Messages are never hard-deleted. The `isDeleted` flag is toggled to `true`, and the UI renders a "This message was deleted" placeholder, preserving conversation context.

### Unread Count & Read Receipts
The `conversationMembers` table stores a `lastReadMessageId` per user per conversation. The `unread.ts` Convex query counts messages in a conversation with an ID greater than `lastReadMessageId`, giving accurate per-conversation unread counts.

---

## 🚢 Deployment

### Deploy to Vercel

```bash
vercel
```

Or connect your GitHub repository to Vercel for automatic deployments on every push to `main`.

Make sure all environment variables from `.env.local` are added to your Vercel project settings.

### Deploy Convex Backend

```bash
npx convex deploy
```

---

## 📄 License

MIT © 2024 — Built with ❤️ by Aman Vijay
