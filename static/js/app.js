const fileInput = document.getElementById("fileInput");
const previewImage = document.getElementById("previewImage");
const emptyState = document.getElementById("emptyState");
const predictButton = document.getElementById("predictButton");
const clearButton = document.getElementById("clearButton");
const predictionLabel = document.getElementById("predictionLabel");
const jsonOutput = document.getElementById("jsonOutput");
const statusText = document.getElementById("statusText");
const statusDot = document.getElementById("statusDot");
const dropZone = document.getElementById("dropZone");

let base64Image = "";

function setStatus(message, state = "idle") {
    statusText.textContent = message;
    statusDot.className = state === "ready" || state === "error" ? state : "";
}

function resetView() {
    base64Image = "";
    fileInput.value = "";
    previewImage.removeAttribute("src");
    previewImage.style.display = "none";
    emptyState.style.display = "grid";
    predictionLabel.textContent = "--";
    jsonOutput.textContent = "{}";
    predictButton.disabled = false;
    setStatus("Waiting for an image");
}

function readFile(file) {
    if (!file) {
        return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
        const dataUrl = event.target.result;
        previewImage.src = dataUrl;
        previewImage.style.display = "block";
        emptyState.style.display = "none";
        base64Image = dataUrl.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, "");
        predictionLabel.textContent = "--";
        jsonOutput.textContent = "{}";
        setStatus("Image loaded", "ready");
    };
    reader.readAsDataURL(file);
}

async function predictImage() {
    if (!base64Image) {
        setStatus("Select an image before prediction", "error");
        return;
    }

    predictButton.disabled = true;
    setStatus("Running prediction");
    predictionLabel.textContent = "Checking";

    try {
        const response = await fetch("/predict", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ image: base64Image }),
        });

        const payload = await response.json();
        jsonOutput.textContent = JSON.stringify(payload, null, 2);

        if (!response.ok) {
            throw new Error(payload.error || "Prediction failed");
        }

        predictionLabel.textContent = payload[0].image;
        setStatus("Prediction completed", "ready");
    } catch (error) {
        predictionLabel.textContent = "Unavailable";
        setStatus(error.message, "error");
    } finally {
        predictButton.disabled = false;
    }
}

fileInput.addEventListener("change", () => readFile(fileInput.files[0]));
predictButton.addEventListener("click", predictImage);
clearButton.addEventListener("click", resetView);

dropZone.addEventListener("dragover", (event) => {
    event.preventDefault();
    dropZone.classList.add("dragging");
});

dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("dragging");
});

dropZone.addEventListener("drop", (event) => {
    event.preventDefault();
    dropZone.classList.remove("dragging");
    readFile(event.dataTransfer.files[0]);
});
