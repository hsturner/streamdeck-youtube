# YouTube Stream Deck Controller

This plugin allows you to play/pause YouTube playback in Chrome directly from your Stream Deck and see the current video title on the button.

## How it works
1. A **Chrome Extension** runs on YouTube tabs and communicates with the Stream Deck plugin via WebSockets.
2. The **Stream Deck Plugin** (Node.js) hosts a WebSocket server and updates the button labels.

## Installation

### 1. Chrome Extension
1. Open Google Chrome and go to `chrome://extensions/`.
2. Enable **Developer mode** (toggle in the top right).
3. Click **Load unpacked**.
4. Select the `chrome-extension` folder located in this project directory.
5. Open YouTube and play a video. You should see "Connected to Stream Deck Bridge" in the console (F12).

### 2. Stream Deck Plugin
1. Open the Stream Deck application.
2. You need to "link" this project to the Stream Deck plugins folder.
3. Open a terminal and run the following command (adjusting the path to where you cloned this repo):
   ```powershell
   # Create a directory in the Stream Deck plugins folder
   $pluginDir = "$env:APPDATA\Elgato\StreamDeck\Plugins\com.gemini.youtube.sdPlugin"
   mkdir $pluginDir -Force
   
   # Copy the necessary files
   cp manifest.json $pluginDir\
   cp index.js $pluginDir\
   cp -Recurse imgs $pluginDir\
   cp -Recurse node_modules $pluginDir\
   ```
4. Restart the Stream Deck application.
5. Look for "YouTube Controller" in the list of actions and drag "Play/Pause" onto a key.

## Usage
- When a YouTube video is playing in Chrome, the button will automatically show the video title.
- Press the button to toggle Play/Pause.
- If multiple YouTube tabs are open, the button will control all of them (toggle), but show the title of the most recently updated one.

## Development
To make changes to the plugin:
1. Edit `src/index.ts`.
2. Run `npm run build` (requires `npx tsc`).
3. Restart Stream Deck.
