document.getElementById("ai").addEventListener("change", toggleAi);
document.getElementById("fps").addEventListener("input", changeFps);
document.getElementById("cameraSelect").addEventListener("change", switchCamera);
document.getElementById("boxes").addEventListener("change", () => {
    showBoxes = document.getElementById("boxes").checked;
});

const video = document.getElementById("video");
const c1 = document.getElementById('c1');
const ctx1 = c1.getContext('2d');

var cameraAvailable = false;
var aiEnabled = false;
var showBoxes = true;
var fps = 16;

var facingMode = "environment";  
var constraints = {
    audio: false,
    video: { facingMode: facingMode }
};

/* ---- START CAMERA ---- */
function camera() {
    navigator.mediaDevices.getUserMedia(constraints)
        .then(stream => {
            cameraAvailable = true;
            video.srcObject = stream;
        })
        .catch(err => {
            console.log("Camera error:", err);
            if (modelIsLoaded) {
                document.getElementById("loadingText").innerText = "Give camera permission";
            }
            setTimeout(camera, 1500);
        });
}

camera();

/* ---- ON PAGE LOAD ---- */
window.onload = function () {
    timerCallback();
};

/* ---- MAIN LOOP ---- */
function timerCallback() {
    if (isReady()) {
        setResolution();
        ctx1.drawImage(video, 0, 0, c1.width, c1.height);
        if (aiEnabled) ai();
    }
    setTimeout(timerCallback, fps);
}

/* Ready check */
function isReady() {
    if (modelIsLoaded && cameraAvailable) {
        document.getElementById("loadingText").style.display = "none";
        document.getElementById("ai").disabled = false;
        return true;
    }
    return false;
}

/* Canvas resolution */
function setResolution() {
    c1.width = video.videoWidth;
    c1.height = video.videoHeight;
}

/* Toggle AI */
function toggleAi() {
    aiEnabled = document.getElementById("ai").checked;
}

/* FPS */
function changeFps() {
    fps = 1000 / document.getElementById("fps").value;
}

/* ---- CAMERA SWITCH ---- */
function switchCamera() {
    facingMode = document.getElementById("cameraSelect").value;
    constraints.video.facingMode = facingMode;
    camera();
}

/* ---- AI DETECTION ---- */
function ai() {
    objectDetector.detect(c1, (err, results) => {
        if (err) return;

        document.getElementById("objectCount").innerText = "Detected: " + results.length;

        results.forEach(obj => {
            if (showBoxes) {
                ctx1.strokeStyle = "red";
                ctx1.lineWidth = 2;
                ctx1.strokeRect(obj.x, obj.y, obj.width, obj.height);

                ctx1.font = "16px Arial";
                ctx1.fillStyle = "red";
                ctx1.fillText(
                    `${obj.label} ${(obj.confidence * 100).toFixed(1)}%`,
                    obj.x + 5, obj.y + 20
                );
            }
        });
    });
}
