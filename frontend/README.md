# Pixie Compositor - Pure Frontend Video Editor

A fully client-side video editing application built with HTML, CSS, and JavaScript, using FFmpeg WASM for video processing.

## Features

- **Video Concatenation**: Join two videos together
- **Transition Effects**: 
  - Crossfade
  - Wipe
  - Dip to Black
  - Direct concatenation
- **File Support**: MP4 format (max 50MB per file)
- **Preview**: Real-time video preview
- **Download**: Export and download processed videos

## Getting Started

### Prerequisites

- A modern web browser with WebAssembly support (Chrome, Firefox, Safari, Edge)
- No backend server required - runs entirely in your browser

### Installation

1. Clone or download this repository
2. Navigate to the `frontend` directory
3. Start a local web server (see below)
4. Open the application in your browser

### Starting a Local Server

#### Option 1: Python

```bash
cd frontend
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

#### Option 2: Node.js (npx)

```bash
cd frontend
npx serve
```

Then open the URL shown in the terminal (typically `http://localhost:3000`).

#### Option 3: Any other web server

You can use any web server to serve the `frontend` directory. The application doesn't require any server-side processing.

## Usage

1. **Select Videos**: Click the file inputs to select two MP4 video files
2. **Choose Transition**: Select a transition effect from the dropdown menu
3. **Process**: Click the "Process Videos" button to start editing
4. **Preview**: Watch the processed video in the output preview
5. **Download**: Click "Download Video" to save the result to your computer

## Technical Details

### FFmpeg WASM

The application uses FFmpeg WASM (WebAssembly) to process videos in the browser. FFmpeg is loaded from CDN:
- FFmpeg: `https://cdn.jsdelivr.net/npm/@ffmpeg/ffmpeg@0.12.6`
- FFmpeg Core: `https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.2`

### Browser Compatibility

- Chrome/Edge: ✅
- Firefox: ✅
- Safari: ✅
- Opera: ✅

### Performance

- Video processing time depends on video length and complexity
- Larger files may take longer to process
- Processing happens in the browser - no data is sent to any server

## Security

- All video processing happens locally in your browser
- No files are uploaded to any server
- No personal data is collected

## Limitations

- Maximum file size: 50MB per video
- Only MP4 format is supported
- Processing speed depends on your computer's performance
- Some complex effects may not be supported

## License

Apache License 2.0 - see LICENSE file for details

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.