# Reverse Engineering Google Emoji Kitchen

This document details the technical journey of reverse-engineering the internal API and data structures used by Google's Emoji Kitchen.

## 1. The Network Investigation 🕵️‍♂️

The first step was analyzing how the official Emoji Kitchen works on Google Search.

1.  **Inspection**: Opening DevTools while interacting with the kitchen revealed network requests to `tenor.googleapis.com`.
2.  **Endpoint Identified**:
    ```http
    GET https://tenor.googleapis.com/v2/featured?key=AIzaSy...&client_key=emoji_kitchen_funbox&q=😀_🦁&collection=emoji_kitchen_v6
    ```
3.  **The Query Format**: Combinations are requested by joining two emojis with an underscore (e.g., `q=😀_🦁`).
4.  **Security Headers**: Direct `fetch` calls failed due to CORS. The API requires specific headers mimicking a Google property:
    -   `Origin: https://www.google.com`
    -   `Referer: https://www.google.com/`

**Solution**: We implemented a Next.js API Proxy (`/api/kitchen`) to inject these headers server-side.

## 2. The Data Mystery (`.pb` file) 🧩

To build a standalone app, we needed to know *which* combinations were valid without guessing. We found the source of truth: `emoji_kitchen_pairs.11.pb`.

### Phase 1: Raw Decoding
Using `protoc --decode_raw`, we got output that looked like text garbage:

```text
2 {
  1: 1
  2: "!\"#$%&'()*..."
}
```

![Protobuf Analysis](./pb-file.png)

-   **Field 1**: Was clearly an index (e.g., `1`).
-   **Field 2**: Looked like meaningful text but made no sense (`!`, `"`, `#`).

### Phase 2: The Realization
We analyzed the ASCII values of the "garbage" characters:
-   `!` is ASCII `33`
-   `"` is ASCII `34`
-   `#` is ASCII `35`

This wasn't text. It was a **byte stream of Varint-encoded integers** that the raw decoder misinterpreted as a string. Field 2 represented a list of **Partner Emoji IDs**.

## 3. The Protobuf Solution 🛠️

Instead of manually parsing binary, we defined a proper schema to force `protoc` to interpret the data correctly.

**`schema.proto`**:
```protobuf
syntax = "proto3";

message EmojiDatabase {
  repeated EmojiDefinition emojis = 1;
  repeated ConnectivityRule connectivity = 2;
  repeated CategoryDefinition categories = 3;
}

message EmojiDefinition {
  string emoji = 1;
  int32 index = 2;
}

message ConnectivityRule {
  int32 left_emoji_index = 1;
  // The magic fix: "packed=true" tells protoc this is a list of varints
  repeated int32 right_emoji_indexes = 2 [packed = true]; 
}

message CategoryDefinition {
  string name = 1;
  int32 startIndex = 2;
}
```

Running the decode with this schema produced clean, usable data:
```text
connectivity {
  left_emoji_index: 1
  right_emoji_indexes: 33
  right_emoji_indexes: 34
  ...
}
```

## 4. The "Hot Pepper" Bug 🌶️

We encountered a subtle bug where simple emojis worked (😀 + 🦁) but others (like 🌶️) failed.

-   **The Cause**: To "clean" the data, we were stripping the hidden **Variation Selector-16** (`\uFE0F`) character from all emojis.
-   **The Issue**: The Tenor API is strict. It sees `🌶` (text style) and `🌶️` (emoji style) as different characters. The API only accepts the canonical emoji style.
-   **The Fix**: We updated our parser to **preserve** the exact byte sequence from the protobuf file, ensuring our app sends the exact same bytes as Google's official implementation.

## Summary

By combining network analysis, binary protocol reverse-engineering, and schema definition, we successfully rebuilt the entire logic of the Emoji Kitchen from scratch.
