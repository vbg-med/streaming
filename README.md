# StreamFlow - Adaptive Video Streaming Platform

StreamFlow is a high-performance, local-storage-based adaptive video streaming platform built with Next.js 16, Node.js, and FFmpeg. It handles the entire lifecycle of a video—from upload and multi-bitrate transcoding to secure HLS delivery with a premium custom player.

## 🚀 Features

-   **Adaptive Bitrate Streaming**: Automatically transcodes videos into HLS (360p, 480p, 720p) for smooth playback on any network.
-   **Custom Video Player**: A premium, custom-built UI using HLS.js, featuring:
    -   Professional seek bar with **Buffer Visualization**.
    -   **Scrub Previews**: Thumbnail seeking powered by automated sprite sheet generation.
    -   Adaptive Quality Selector (Manual & Auto modes).
-   **Advanced Transcoding Pipeline**:
    -   Automated thumbnail and sprite sheet generation.
    -   Duration and resolution metadata extraction.
    -   Optimized background processing using FFmpeg.
-   **Modern UI/UX**:
    -   Beautiful Dark/Light mode support with **Magic UI Animated Transitions**.
    -   Responsive design with Tailwind CSS.
    -   Drag-and-drop video upload zone.
-   **Docker Ready**: Fully containerized with Docker and Docker Compose for easy deployment.

## 🛠️ Tech Stack

-   **Frontend**: Next.js 16 (App Router), React, Tailwind CSS, Lucide React, Magic UI.
-   **State Management**: MobX (MobX-React-Lite).
-   **Processing**: FFmpeg (via `ffmpeg-static` and `execa`).
-   **Storage**: Local Filesystem (buffered stream uploads).
-   **Streaming**: HLS.js.

## 📦 Getting Started

### Prerequisites

-   Node.js 20+
-   Docker (optional, for containerized deployment)
-   FFmpeg (installed on system if not using Docker)

### Local Development

1.  **Clone the repository**:
    ```bash
    git clone <your-repo-url>
    cd streaming
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Run the development server**:
    ```bash
    npm run dev
    ```
    Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Docker Deployment (Recommended)

The easiest way to run StreamFlow is using Docker Compose, which handles all dependencies (including FFmpeg) and persistent volumes.

```bash
docker-compose up --build -d
```

Your videos and segments will be persisted in the `src/uploads` and `src/streams` directories on your host machine.

## 📂 Project Structure

-   `src/app/api/upload`: Handles video uploads and triggers transcoding.
-   `src/app/api/stream`: Securely serves HLS playlists and segments.
-   `src/lib/transcoder.ts`: Core FFmpeg processing logic.
-   `src/components/VideoPlayer.tsx`: Custom HLS player implementation.
-   `src/stores/VideoStore.ts`: Centralized MobX state management.

## 📜 License

MIT &copy; 2026 StreamFlow Architecture.
