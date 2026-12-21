# NamDocs

NamDocs is a browser extension for reading, printing, and working with web content. It combines a document reader for Studocu, Scribd, and SlideShare with PDF export, table utilities, and everyday browser tools. The popup is in Vietnamese.

## Install in Chrome or Edge

1. Download or clone this repository. If you downloaded a ZIP, extract it first.
2. Open `chrome://extensions` in Chrome or `edge://extensions` in Edge.
3. Turn on **Developer mode**, then select **Load unpacked**.
4. Choose the folder that directly contains [manifest.json](manifest.json). In the development workspace, that folder is `UsefulDocs`.
5. Open the browser's Extensions menu and pin **NamDocs** to the toolbar for easy access.

You can load the source directly without building it. After updating the files, select **Reload** on the NamDocs card and reopen the popup. If the browser reports a missing manifest, check that you selected the folder containing `manifest.json`.

## Read and save a PDF

1. Open a document on Studocu, Scribd, or SlideShare. In SlideShare, use the vertical viewer.
2. Open NamDocs and select **PDF Studocu**, **PDF Scribd**, or **PDF SlideShare** under **Tải và in PDF** (PDF and printing).
3. Keep the tab in the foreground while the reader collects pages. Check the page count and any image warnings before printing.
4. Select **In / Lưu PDF** (Print / Save PDF). Choose **Save as PDF** in the browser's print dialog and review the preview.
5. Select **Quay lại** (Back) or press **Esc** to close the reader and return to the original page.

The reader uses the content available in the site's viewer. For a regular web page, use **In trang web** (Print web page). For Google Docs, Sheets, and Slides, use the matching PDF export tool. Google Drive downloads depend on your account permissions.

## Main features

| Feature | What you can do |
| --- | --- |
| Reading and display | Use focus mode, read selected text aloud with an on-device voice, find headings, or adjust text size and spacing. |
| Tables | Sort rows, add row numbers, transpose a table, or export it to CSV. |
| Page inspection | List links, images, or media sources and inspect fonts or page metadata. |
| **Công cụ khác** (Other tools) | Capture screenshots, create QR codes, generate passwords locally, clean tracking parameters from URLs, and export bookmarks. Bookmark export requests permission when you use it. |
| Popup controls | Press **/** to search, use the filter to choose a group, or star a tool to save it under **Yêu thích** (Favorites). **Gần đây** shows recent tools. The sun or moon icon switches the theme. |

Open **Hướng dẫn** (Help) in the popup for instructions specific to each tool. Tools that work on a web page may be unavailable on browser settings pages, extension stores, or built-in PDF viewers.

## Development and license

See the [NamDocs development skill](.agents/skills/namdocs-development/SKILL.md) for the architecture, upstream integration, testing, and packaging workflow.

NamDocs builds on Useful Scripts by Hoang Tran. See the [MIT license](LICENSE).
