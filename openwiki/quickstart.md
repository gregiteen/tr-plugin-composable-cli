---
type: guide
title: Quickstart Guide
description: A concise introduction to setting up and using the OpenWiki repository.
tags: [getting-started, documentation]
sources:
  - id: openwiki-source-23775c3de52f3ab95a13cb8b
    resource: repo://README.md
generated: { by: "openwiki/0.7.3", at: "2026-10-31T00:55:14.075Z" }
---

# Quickstart Guide

Welcome to OpenWiki! This guide provides a quick introduction to setting up and navigating the repository.

## Installation

To install OpenWiki:

1. Clone the repository:
   ```bash
   git clone https://github.com/openwiki/openwiki.git
   ```

2. Install dependencies:
   ```bash
   cd openwiki
   npm install
   ```

## Running the Development Server

Start the development server with:

```bash
npm run dev
```

The server will be available at `http://localhost:3000`.

## Contributing

To contribute:

1. Create a new branch:
   ```bash
   git checkout -b feature/new-feature
   ```

2. Make your changes and commit them:
   ```bash
   git commit -am "Add new feature"
   ```

3. Push your branch:
   ```bash
   git push origin feature/new-feature
   ```

4. Create a pull request on GitHub.
