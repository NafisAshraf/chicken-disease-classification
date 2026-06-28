import os
import subprocess
import sys

from flask import Flask, jsonify, render_template, request
from flask_cors import CORS, cross_origin

from chicken_classifier.pipeline.predict import PredictionPipeline
from chicken_classifier.utils.common import decode_image

os.putenv("LANG", "en_US.UTF-8")
os.putenv("LC_ALL", "en_US.UTF-8")

app = Flask(__name__)
CORS(app)


class ClientApp:
    def __init__(self):
        self.filename = "inputImage.jpg"
        self.classifier = PredictionPipeline(self.filename)


clApp = ClientApp()


@app.route("/", methods=["GET"])
@cross_origin()
def home():
    return render_template("index.html")


@app.route("/train", methods=["GET", "POST"])
@cross_origin()
def train_route():
    result = subprocess.run(
        [sys.executable, "main.py"],
        check=False,
        capture_output=True,
        text=True,
    )
    if result.returncode != 0:
        return jsonify({"status": "failed", "error": result.stderr}), 500
    return jsonify({"status": "success", "message": "Training completed successfully"})


@app.route("/predict", methods=["POST"])
@cross_origin()
def predict_route():
    payload = request.get_json(silent=True) or {}
    image = payload.get("image")

    if not image:
        return jsonify({"error": "No image data received"}), 400

    model_path = os.path.join("artifacts", "training", "model.h5")
    if not os.path.exists(model_path):
        return jsonify({"error": "Trained model not found. Run the training pipeline first."}), 404

    try:
        decode_image(image, clApp.filename)
        result = clApp.classifier.predict()
        return jsonify(result)
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8080, debug=True)
