import streamDeck, { KeyDownEvent, WillAppearEvent } from "@elgato/streamdeck";
import { WebSocketServer, WebSocket } from "ws";

// --- GLOBAL STATE ---
let currentTitle = "No Video";
const connectedClients: Set<WebSocket> = new Set();

// --- WEBSOCKET SERVER ---
const wss = new WebSocketServer({ port: 38472 });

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
        } catch (err) {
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

function broadcast(message: any) {
    const data = JSON.stringify(message);
    for (const client of connectedClients) {
        if (client.readyState === WebSocket.OPEN) {
            client.send(data);
        }
    }
}

/**
 * Wraps text into multiple lines. Adjusted for FontSize 10.
 */
function wrapText(text: string, maxCharsPerLine: number = 12, maxLines: number = 4): string {
    const words = text.split(/\s+/);
    let lines: string[] = [];
    let currentLine = "";

    for (const word of words) {
        if ((currentLine + word).length <= maxCharsPerLine) {
            currentLine += (currentLine ? " " : "") + word;
        } else {
            if (currentLine) lines.push(currentLine);
            currentLine = word;
            if (currentLine.length > maxCharsPerLine) {
                lines.push(currentLine.substring(0, maxCharsPerLine));
                currentLine = currentLine.substring(maxCharsPerLine);
            }
        }
        if (lines.length >= maxLines) break;
    }
    if (lines.length < maxLines && currentLine) {
        lines.push(currentLine);
    }

    return lines.slice(0, maxLines).join("\n");
}

function updateAllActionTitles() {
    const wrappedTitle = wrapText(currentTitle);
    for (const action of (streamDeck.actions as any)) {
        action.setTitle(wrappedTitle);
    }
}

// --- GLOBAL STREAM DECK EVENT LISTENERS ---

// Handle Key Presses
streamDeck.actions.onKeyDown((ev) => {
    if (ev.action.manifestId === "com.gemini.youtube.playpause") {
        broadcast({ command: "toggle" });
    }
});

// Handle Action Appearing
streamDeck.actions.onWillAppear((ev) => {
    const wrappedTitle = wrapText(currentTitle);
    ev.action.setTitle(wrappedTitle);
});

// Connect to Stream Deck
streamDeck.connect();
