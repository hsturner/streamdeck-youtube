let socket = null;
let reconnectInterval = 5000;

function connect() {
    socket = new WebSocket("ws://localhost:38472");

    socket.onopen = () => {
        console.log("Connected to Stream Deck Bridge");
        sendUpdate();
    };

    socket.onmessage = (event) => {
        console.log("Received message from Stream Deck:", event.data);
        try {
            const message = JSON.parse(event.data);
            if (message.command === "toggle") {
                console.log("Toggling playback...");
                togglePlayback();
            }
        } catch (e) {
            console.error("Error parsing message:", e);
        }
    };

    socket.onclose = () => {
        console.log("Disconnected from Stream Deck Bridge. Reconnecting...");
        setTimeout(connect, reconnectInterval);
    };

    socket.onerror = (err) => {
        console.error("WebSocket error:", err);
        socket.close();
    };
}

function getTitle() {
    let title = document.title.replace(" - YouTube", "");
    title = title.replace(/^\(\d+\)\s+/, ""); 
    return title;
}

function isPlaying() {
    const video = document.querySelector('video');
    return video ? !video.paused && !video.ended : false;
}

function sendUpdate() {
    if (socket && socket.readyState === WebSocket.OPEN) {
        const update = {
            type: "update",
            title: getTitle(),
            playing: isPlaying()
        };
        socket.send(JSON.stringify(update));
    }
}

function togglePlayback() {
    // Try standard video element first
    const video = document.querySelector('video');
    // Also try the YouTube player API element
    const player = document.getElementById('movie_player');
    
    if (player && typeof player.pauseVideo === 'function') {
        const state = player.getPlayerState();
        if (state === 1) { // 1 is playing
            player.pauseVideo();
        } else {
            player.playVideo();
        }
        console.log("Toggle via Player API successful");
    } else if (video) {
        if (video.paused) {
            video.play().catch(e => console.error("Play failed:", e));
        } else {
            video.pause();
        }
        console.log("Toggle via Video Element successful");
    } else {
        console.warn("No video element or player found to toggle");
    }
}

// Observe title changes
const titleElement = document.querySelector('title');
if (titleElement) {
    const titleObserver = new MutationObserver(() => {
        sendUpdate();
    });
    titleObserver.observe(titleElement, { childList: true });
}

// Observe video events
document.addEventListener('play', sendUpdate, true);
document.addEventListener('pause', sendUpdate, true);
document.addEventListener('ended', sendUpdate, true);

// Initial connect
connect();

// Periodic update
setInterval(sendUpdate, 5000);
