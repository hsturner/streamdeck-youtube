"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const streamdeck_1 = __importDefault(require("@elgato/streamdeck"));
const ws_1 = require("ws");
// --- GLOBAL STATE ---
let currentTitle = "No Video";
const connectedClients = new Set();
// --- WEBSOCKET SERVER ---
const wss = new ws_1.WebSocketServer({ port: 38472 });
wss.on("connection", (ws) => {
    connectedClients.add(ws);
    ws.send(JSON.stringify({ command: "connected", title: currentTitle }));
    ws.on("message", (data) => {
        try {
            const message = JSON.parse(data.toString());
            if (message.type === "update") {
                currentTitle = message.title;
                updateAllActionTitles();
            }
        }
        catch (err) {
            console.error("WSS Msg Error:", err);
        }
    });
    ws.on("close", () => {
        connectedClients.delete(ws);
        if (connectedClients.size === 0) {
            currentTitle = "No Video";
            updateAllActionTitles();
        }
    });
});
function broadcast(message) {
    const data = JSON.stringify(message);
    for (const client of connectedClients) {
        if (client.readyState === ws_1.WebSocket.OPEN) {
            client.send(data);
        }
    }
}
/**
 * Wraps text into multiple lines. Adjusted for FontSize 10.
 */
function wrapText(text, maxCharsPerLine = 12, maxLines = 4) {
    const words = text.split(/\s+/);
    let lines = [];
    let currentLine = "";
    for (const word of words) {
        if ((currentLine + word).length <= maxCharsPerLine) {
            currentLine += (currentLine ? " " : "") + word;
        }
        else {
            if (currentLine)
                lines.push(currentLine);
            currentLine = word;
            if (currentLine.length > maxCharsPerLine) {
                lines.push(currentLine.substring(0, maxCharsPerLine));
                currentLine = currentLine.substring(maxCharsPerLine);
            }
        }
        if (lines.length >= maxLines)
            break;
    }
    if (lines.length < maxLines && currentLine) {
        lines.push(currentLine);
    }
    return lines.slice(0, maxLines).join("\n");
}
function updateAllActionTitles() {
    const wrappedTitle = wrapText(currentTitle);
    for (const action of streamdeck_1.default.actions) {
        action.setTitle(wrappedTitle);
    }
}
// --- GLOBAL STREAM DECK EVENT LISTENERS ---
// Handle Key Presses
streamdeck_1.default.actions.onKeyDown((ev) => {
    if (ev.action.manifestId === "com.gemini.youtube.playpause") {
        broadcast({ command: "toggle" });
    }
});
// Handle Action Appearing
streamdeck_1.default.actions.onWillAppear((ev) => {
    const wrappedTitle = wrapText(currentTitle);
    ev.action.setTitle(wrappedTitle);
});
// Connect to Stream Deck
streamdeck_1.default.connect();
