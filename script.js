
// AR LASER BATTLE
// Local browser demo

const $ = (id) => document.getElementById(id);

let cameraStream = null;
let score = 0;
let health = 100;
let timeLeft = 60;
let timerInterval = null;
let roomCode = "";
let cameraStarting = false;

// SCREEN MANAGEMENT
function showScreen(screenId) {
  ["mainMenu", "lobby", "gameScreen", "winnerScreen"]
    .forEach(id => $(id).classList.add("hidden"));

  $(screenId).classList.remove("hidden");
}

// ROOM CODE
function generateRoomCode() {
  return Math.random().toString(36)
    .substring(2, 8).toUpperCase();
}

// CREATE ROOM
function createRoom() {
  const name = $("playerName").value.trim();

  if (!name) {
    alert("Please enter your player name.");
    return;
  }

  roomCode = generateRoomCode();

  $("displayRoomCode").innerText = roomCode;
  $("playerInfo").innerText = name + " - Player 1";
  $("message").innerText = "Room created successfully!";

  showScreen("lobby");
}

// JOIN ROOM
function joinRoom() {
  const name = $("playerName").value.trim();
  const code = $("roomCode").value.trim().toUpperCase();

  if (!name || !code) {
    alert("Please enter your name and room code.");
    return;
  }

  roomCode = code;

  $("displayRoomCode").innerText = code;
  $("playerInfo").innerText = name + " - Demo player";
  $("message").innerText = "Demo room opened.";

  showScreen("lobby");
}

// CAMERA ERROR MESSAGE
function getCameraErrorMessage(error) {
  if (!window.isSecureContext) {
    return "Camera needs HTTPS. Open your game using its HTTPS website.";
  }

  switch (error.name) {
    case "NotAllowedError":
      return "Camera permission denied. Allow camera access in browser settings.";

    case "NotFoundError":
      return "No camera found on this device.";

    case "NotReadableError":
      return "Camera is busy. Close other apps using the camera and try again.";

    case "OverconstrainedError":
      return "Requested camera is unavailable. Trying another camera may help.";

    case "SecurityError":
      return "Browser security blocked camera access. Use HTTPS.";

    default:
      return error.message || "Unknown camera error.";
  }
}

// START CAMERA
async function startCamera() {
  if (cameraStarting) return;

  if (cameraStream) {
    $("cameraMessage").innerText = "CAMERA LIVE";
    return;
  }

  if (!navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia) {
    $("cameraMessage").innerText = "CAMERA NOT SUPPORTED";
    alert("Camera needs a supported browser and HTTPS connection.");
    return;
  }

  cameraStarting = true;
  $("cameraBtn").disabled = true;
  $("cameraMessage").innerText = "STARTING CAMERA...";

  try {
    // First try the rear camera.
    try {
      cameraStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false
      });
    } catch (firstError) {
      // Fallback: allow any available camera.
      cameraStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false
      });
    }

    const video = $("camera");
    video.srcObject = cameraStream;
    await video.play();

    $("cameraMessage").innerText = "CAMERA LIVE";
    $("gameMessage").innerText = "Camera connected successfully.";

  } catch (error) {
    cameraStream = null;
    $("cameraMessage").innerText = "CAMERA ERROR";

    const message = getCameraErrorMessage(error);
    $("gameMessage").innerText = message;
    alert(message);

    console.error("Camera error:", error);

  } finally {
    cameraStarting = false;
    $("cameraBtn").disabled = false;
  }
}

// STOP CAMERA
function stopCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach(track => track.stop());
    cameraStream = null;
  }

  $("camera").srcObject = null;
  $("cameraMessage").innerText = "CAMERA OFF";
}

// START GAME
function startGame() {
  score = 0;
  health = 100;
  timeLeft = 60;

  updateHUD();
  showScreen("gameScreen");

  $("gameMessage").innerText = "MATCH STARTED!";
  startTimer();
  startCamera();
}

// TIMER
function startTimer() {
  clearInterval(timerInterval);

  $("timer").innerText = timeLeft;

  timerInterval = setInterval(() => {
    timeLeft--;

    $("timer").innerText = timeLeft;

    if (timeLeft <= 0) {
      endGame();
    }
  }, 1000);
}

// DIGITAL SCORE DEMO
function tagAction() {
  if (timeLeft <= 0) return;

  score += 10;
  updateHUD();

  $("gameMessage").innerText = "DIGITAL TAG! +10 POINTS";
}

// UPDATE HUD
function updateHUD() {
  $("score").innerText = score;
  $("health").innerText = health;
}

// END GAME
function endGame() {
  clearInterval(timerInterval);
  stopCamera();

  $("winnerText").innerText = "MATCH FINISHED";
  $("finalScore").innerText = "Your Score: " + score;

  showScreen("winnerScreen");
}

// BACK TO MENU
function backToMenu() {
  stopCamera();
  clearInterval(timerInterval);

  timeLeft = 60;
  showScreen("mainMenu");
}

// BUTTON EVENTS
$("createBtn").addEventListener("click", createRoom);
$("joinBtn").addEventListener("click", joinRoom);
$("startGameBtn").addEventListener("click", startGame);
$("cameraBtn").addEventListener("click", startCamera);
$("stopBtn").addEventListener("click", stopCamera);
$("tagBtn").addEventListener("click", tagAction);
$("backBtn").addEventListener("click", backToMenu);
$("restartBtn").addEventListener("click", backToMenu);

// Stop camera if the page is closed.
window.addEventListener("pagehide", stopCamera);
