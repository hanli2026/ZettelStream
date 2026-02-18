# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **Digital Zettelkasten Pipeline** - a Chrome browser extension that automatically captures web content and saves it directly to an Obsidian knowledge base. The project implements Luhmann's Zettelkasten methodology by creating a frictionless knowledge capture pipeline between the web browser and local note-taking systems.

**Current Status:** Planning phase - project architecture is documented, implementation pending.

## Architecture

This is a Manifest V3 Chrome extension with four main components:

### Component Architecture

| Component | Responsibility | Technology |
|-----------|---------------|------------|
| **Popup Authorization Page** | Handle initial directory access authorization and establish persistent storage | HTML/JS + `showDirectoryPicker` + IndexedDB |
| **Background Script** | Listen for right-click context menu commands, handle timing logic, schedule file writes | Service Worker (Manifest V3) |
| **Content Script** | Extract webpage metadata (title, URL), render visual feedback (Toast notifications) | DOM Manipulation + CSS Animation |
| **Storage Layer** | Write to Obsidian vault `Knowledge_Inbox/` directory | FileSystemWritableFileStream |

### Data Flow

1. User right-clicks on webpage content
2. Selects "发送至 Obsidian 卡片盒" (Send to Obsidian Card Box) from context menu
3. Content script extracts selected markdown text and webpage metadata
4. Background script retrieves persistent directory handle from IndexedDB
5. Navigates to `Knowledge_Inbox` folder in Obsidian vault
6. Finds or creates weekly markdown file (format: `YYYY-Www.md`, e.g., `2026-W08.md`)
7. Appends formatted note with metadata template

### File Naming Convention

- **Pattern:** `YYYY-Www.md` (ISO 8601 week number)
- **Example:** `2026-W08.md`
- **Location:** `[Obsidian_Vault]/Knowledge_Inbox/`
- **Write Mode:** Append (create with header if doesn't exist)

### Note Template

```markdown
---
- [Selected Markdown content]
**Source**: [Webpage Title](URL)
**Metadata**: 2026-02-18 10:30 | #ToSummarize
```

The `#ToSummarize` tag is designed to be recognized by AI plugins (Smart Connections, Local LLM) for automated knowledge processing.

## Implementation Phases

### Phase 1: Foundation & Authorization (MVP)
- Initialize Manifest V3 project structure
- Declare permissions: `["contextMenus", "storage"]`
- Implement popup with `showDirectoryPicker()` authorization
- Store directory handle in IndexedDB for persistence
- Register context menu item

### Phase 2: Core Capture Logic
- Integrate Turndown library for HTML-to-Markdown conversion
- Implement ISO week number calculation module
- Develop file writing logic with FileSystem API
- Handle weekly file creation and appending

### Phase 3: UX & Error Handling
- Implement Toast notification system
- Add styles for dark/light mode compatibility
- Exception handling for unauthorized/moved directories
- User feedback for sync status

## Key Technologies

- **Chrome Extension Manifest V3** - Modern extension platform
- **File System Access API** - Direct filesystem access for file operations
- **IndexedDB** - Persistent storage for directory handles
- **Service Workers** - Background script execution model
- **Turndown** - HTML to Markdown conversion library

## Development Notes

- This project uses File System Access API which requires user gesture for initial authorization
- Directory handles stored in IndexedDB can persist across sessions but may become invalid if the directory is moved/deleted
- The extension requires explicit user permission to access the Obsidian vault directory
- Weekly file aggregation is intentional to facilitate weekly knowledge reviews and AI-generated knowledge graphs

## Future Integration Points

- **AI Plugin Integration:** The `#ToSummarize` tag enables automated processing by Obsidian AI plugins
- **Knowledge Graph:** Weekly aggregation supports AI-powered generation of knowledge connection graphs
- **Batch Processing:** Weekly files structure enables efficient bulk processing and analysis
