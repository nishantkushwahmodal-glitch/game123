
function createRoom() {
    const name = document.getElementById("playerName").value.trim();

    if (!name) {
        alert("Please enter your player name!");
        return;
    }

    document.getElementById("message").innerText =
        "Welcome " + name + "! Multiplayer setup coming next.";
}

function joinRoom() {
    const name = document.getElementById("playerName").value.trim();
    const code = document.getElementById("roomCode").value.trim();

    if (!name || !code) {
        alert("Enter your name and room code!");
        return;
    }

    document.getElementById("message").innerText =
        "Hello " + name + "! Room: " + code;
}
let cameraStream;

async function startCamera() {
    try {
        cameraStream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: "environment"
            },
            audio: false
        });

        document.getElementById("camera").srcObject = cameraStream;

    } catch (error) {
        alert("Camera access nahi mil paya. HTTPS aur camera permission check karo.");
    }
}

function stopCamera() {
    if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        cameraStream = null;
    }

    document.getElementById("camera").srcObject = null;
}