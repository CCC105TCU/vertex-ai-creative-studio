// Global variables
let video1File = null;
let video2File = null;
let outputVideoUrl = null;
let ffmpeg = null;

// Initialize the app
function initApp() {
    // Set up event listeners
    document.getElementById('video1').addEventListener('change', (e) => loadVideo(e, 'preview1'));
    document.getElementById('video2').addEventListener('change', (e) => loadVideo(e, 'preview2'));
    document.getElementById('processBtn').addEventListener('click', processVideos);
    document.getElementById('downloadBtn').addEventListener('click', downloadVideo);
    
    // Initialize FFmpeg in the background
    initFFmpeg().catch(error => {
        console.error('Error initializing FFmpeg:', error);
    });
}

// Load video preview
function loadVideo(event, previewId) {
    const file = event.target.files[0];
    const previewElement = document.getElementById(previewId);
    
    if (file) {
        // Validate file type
        if (!file.type.startsWith('video/')) {
            alert('Please select a video file');
            event.target.value = ''; // Reset file input
            return;
        }
        
        // Validate file size (max 50MB)
        if (file.size > 50 * 1024 * 1024) {
            alert('Video file size cannot exceed 50MB');
            event.target.value = ''; // Reset file input
            return;
        }
        
        const videoElement = document.createElement('video');
        videoElement.src = URL.createObjectURL(file);
        videoElement.controls = true;
        videoElement.muted = true;
        videoElement.loop = true;
        
        previewElement.innerHTML = '';
        previewElement.appendChild(videoElement);
        
        // Store the file
        if (previewId === 'preview1') {
            video1File = file;
        } else if (previewId === 'preview2') {
            video2File = file;
        }
        
        // Update UI
        updateProcessButton();
    }
}

// Update process button state
function updateProcessButton() {
    const processBtn = document.getElementById('processBtn');
    processBtn.disabled = !video1File || !video2File;
}

// Initialize FFmpeg
async function initFFmpeg() {
    if (ffmpeg) return;
    
    try {
        const { createFFmpeg } = await import('https://cdn.jsdelivr.net/npm/@ffmpeg/ffmpeg@0.12.6/dist/ffmpeg.esm.min.js');
        ffmpeg = createFFmpeg({ 
            log: true,
            corePath: 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.2/dist/ffmpeg-core.js'
        });
        
        await ffmpeg.load();
        console.log('FFmpeg loaded successfully');
        
        // Update status
        updateStatus('FFmpeg loaded and ready');
    } catch (error) {
        console.error('Error loading FFmpeg:', error);
        updateStatus('Error loading FFmpeg: ' + error.message);
    }
}

// Update status message
function updateStatus(message) {
    const status = document.getElementById('status');
    status.textContent = message;
}

// Update progress bar
function updateProgress(progress) {
    const progressBar = document.getElementById('progressBar');
    progressBar.style.width = progress + '%';
}

// Process videos
async function processVideos() {
    if (!video1File || !video2File) {
        alert('Please select both videos');
        return;
    }
    
    const processBtn = document.getElementById('processBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    
    // Disable buttons during processing
    processBtn.disabled = true;
    downloadBtn.disabled = true;
    
    // Update UI
    updateStatus('Processing videos...');
    updateProgress(0);
    
    try {
        // Ensure FFmpeg is loaded
        if (!ffmpeg) {
            await initFFmpeg();
        }
        
        // Write files to FFmpeg filesystem
        updateStatus('Writing files to FFmpeg filesystem...');
        updateProgress(10);
        
        ffmpeg.FS('writeFile', 'video1.mp4', new Uint8Array(await video1File.arrayBuffer()));
        ffmpeg.FS('writeFile', 'video2.mp4', new Uint8Array(await video2File.arrayBuffer()));
        
        // Get selected transition
        const transitionSelect = document.getElementById('transition');
        const transition = transitionSelect.value;
        
        // Build FFmpeg command based on transition
        let command = [];
        
        if (transition === 'concat') {
            // Concatenate videos
            command = [
                '-i', 'video1.mp4',
                '-i', 'video2.mp4',
                '-filter_complex', '[0:v] [0:a] [1:v] [1:a] concat=n=2:v=1:a=1 [v] [a]',
                '-map', '[v]',
                '-map', '[a]',
                '-c:v', 'libx264',
                '-c:a', 'aac',
                'output.mp4'
            ];
        } else if (transition === 'crossfade') {
            // Crossfade transition
            command = [
                '-i', 'video1.mp4',
                '-i', 'video2.mp4',
                '-filter_complex', 
                '[0:v]fade=t=out:st=2:d=1[v0]; [1:v]fade=t=in:st=0:d=1[v1]; [v0][v1]concat=n=2:v=1:a=0[v]; ' +
                '[0:a]afade=t=out:st=2:d=1[a0]; [1:a]afade=t=in:st=0:d=1[a1]; [a0][a1]concat=n=2:v=0:a=1[a]',
                '-map', '[v]',
                '-map', '[a]',
                '-c:v', 'libx264',
                '-c:a', 'aac',
                'output.mp4'
            ];
        } else if (transition === 'wipe') {
            // Wipe transition
            command = [
                '-i', 'video1.mp4',
                '-i', 'video2.mp4',
                '-filter_complex', 
                '[0:v]drawbox=x=0:y=0:w=iw:h=ih:color=black:t=fill[v0]; ' +
                '[1:v][v0]overlay=0:0:enable=between(t\,2\,3)[v]; ' +
                '[0:a]afade=t=out:st=2:d=1[a0]; [1:a]afade=t=in:st=0:d=1[a1]; [a0][a1]concat=n=2:v=0:a=1[a]',
                '-map', '[v]',
                '-map', '[a]',
                '-c:v', 'libx264',
                '-c:a', 'aac',
                'output.mp4'
            ];
        } else if (transition === 'dipToBlack') {
            // Dip to black transition
            command = [
                '-i', 'video1.mp4',
                '-i', 'video2.mp4',
                '-filter_complex', 
                '[0:v]fade=t=out:st=2:d=1:alpha=1[v0]; [1:v]fade=t=in:st=0:d=1:alpha=1[v1]; [v0][v1]concat=n=2:v=1:a=0[v]; ' +
                '[0:a]afade=t=out:st=2:d=1[a0]; [1:a]afade=t=in:st=0:d=1[a1]; [a0][a1]concat=n=2:v=0:a=1[a]',
                '-map', '[v]',
                '-map', '[a]',
                '-c:v', 'libx264',
                '-c:a', 'aac',
                'output.mp4'
            ];
        }
        
        // Run FFmpeg command
        updateStatus('Processing with FFmpeg...');
        updateProgress(30);
        
        await ffmpeg.run(...command);
        
        // Read output file
        updateStatus('Reading output file...');
        updateProgress(80);
        
        const data = ffmpeg.FS('readFile', 'output.mp4');
        const blob = new Blob([data.buffer], { type: 'video/mp4' });
        outputVideoUrl = URL.createObjectURL(blob);
        
        // Display output video
        const outputVideoElement = document.getElementById('outputVideo');
        const videoElement = document.createElement('video');
        videoElement.src = outputVideoUrl;
        videoElement.controls = true;
        videoElement.muted = true;
        videoElement.loop = true;
        
        outputVideoElement.innerHTML = '';
        outputVideoElement.appendChild(videoElement);
        
        // Update UI
        updateStatus('Processing complete!');
        updateProgress(100);
        downloadBtn.disabled = false;
        
    } catch (error) {
        console.error('Error processing videos:', error);
        updateStatus('Error: ' + error.message);
    } finally {
        processBtn.disabled = false;
    }
}

// Download video
function downloadVideo() {
    if (!outputVideoUrl) return;
    
    const a = document.createElement('a');
    a.href = outputVideoUrl;
    a.download = 'pixie-compositor-output.mp4';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}

// Initialize app when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}