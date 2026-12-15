# AI Hub

AI Hub is a free-to-use browser-local AI playground. It runs open models on the user's device with WebLLM/WebGPU, so no provider API key is needed for the included local models.

## Features
- Single AI chat
- Blind Arena comparison
- Multi-model response comparison
- Android APK wrapper (WebView)
- GitHub Pages web app

## Important limitations
- No unlimited cloud inference is provided. Models run on the user's device.
- First run downloads large model files and requires internet access.
- WebGPU, device memory, GPU support, battery, and thermal limits affect availability and speed.
- Android APK opens the secure GitHub Pages app; WebGPU support depends on Android System WebView/GPU. If unsupported, open the same URL in a current Chrome browser.
- Free local inference does not create or issue third-party API keys or bypass provider quotas.

## Web
After GitHub Pages deployment: https://parkjaeha1080.github.io/ai-hub/

## Android APK
Push to main or manually run **Build Android APK** in GitHub Actions. Download `ai-hub-debug-apk` from the workflow run's Artifacts section.
