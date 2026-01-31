# Emoji Kitchen Clone 🧑‍🍳

[![Live Demo](https://img.shields.io/badge/demo-active-success)](https://emoji-kitchen-clone.vercel.app/)
[![GitHub](https://img.shields.io/badge/github-repo-black?logo=github)](https://github.com/monkey-mode/emoji-kitchen-clone)

A high-fidelity implementation of Google's **Emoji Kitchen**, built from first principles. This project reverse-engineers the internal Tenor API to provide real-time, high-quality emoji mashups in a premium interface.

![App Preview](./public/preview.png)

## ✨ Features

- **Reverse Engineered Core**: Built by decoding Google's `protobuf` data (`emoji_kitchen_pairs.pb`) to map the entire connectivity graph of 100,000+ combinations.
- **Premium UI**: A sleek, glassmorphic dark mode interface powered by **Tailwind CSS v4**.
- **Bidirectional Filtering**: Smart logic that filters compatible emojis in real-time, whether you start comfortably from the Left or the Right.
- **Tenor API Proxy**: A custom Next.js API route that handles the authenticated handshake with Google's servers to fetch high-res stickers.
- **Fluid Animations**: Interactive feedback and smooth state transitions using **Framer Motion**.

## 🛠️ Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Animation**: [Framer Motion](https://www.framer.com/motion/)
- **Data**: Google Protobuf & Tenor API
- **Icons**: [Lucide React](https://lucide.dev/)

## �️‍♂️ Engineering Deep Dive

We didn't just wrap an API. We deconstructed the binary protocols used by Gboard. 
Read the full story: **[The Reverse Engineering Journey](./REVERSE_ENGINEERING.md)**.

## 🚀 Getting Started

1.  **Clone the repo**
    ```bash
    git clone https://github.com/monkey-mode/emoji-kitchen-clone.git
    cd emoji-kitchen-clone
    ```

2.  **Install dependencies**
    ```bash
    bun install
    # or npm install
    ```

3.  **Run the mix server**
    ```bash
    bun dev
    ```
    Open [http://localhost:3000](http://localhost:3000) and start cooking!

## 📜 Credits

-   **Emoji Design**: Google Noto Color Emoji
-   **API Services**: Tenor / Google
-   **Concept**: Gboard Team

---
*This is an educational project and is not affiliated with Google.*
