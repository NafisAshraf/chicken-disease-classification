# Chicken Disease Classification

Chicken fecal image classification using TensorFlow, VGG16 transfer learning, and a Flask prediction interface. The project classifies uploaded fecal images into two classes:

- `Coccidiosis`
- `Healthy`

The code follows a staged ML workflow: data ingestion, base model preparation, training, evaluation, and prediction.

## Web App

The Flask app provides an upload-and-predict interface for local inference.

![Application interface](docs/images/app_interface.png)

Run the app:

```bash
uv run python app.py
```

Open:

```text
http://localhost:8080
```

Prediction requires a trained model at:

```text
artifacts/training/model.h5
```

## Dataset

The dataset is downloaded from:

```text
https://github.com/entbappy/Branching-tutorial/raw/master/Chicken-fecal-images.zip
```

After ingestion, the extracted dataset is stored at:

```text
artifacts/data_ingestion/Chicken-fecal-images
```

### Sample Images

The grid below shows real samples from the extracted dataset.

![Sample images by class](docs/images/sample_images_by_class.png)

### Class Distribution

The downloaded dataset contains an equal number of images for both classes.

![Class distribution](docs/images/class_distribution.png)

## Model

The classifier uses the same VGG16 transfer-learning setup as the reference workflow:

| Setting | Value |
| --- | --- |
| Base model | VGG16 |
| Weights | ImageNet |
| Include top | `False` |
| Input size | `224 x 224 x 3` |
| Trainable base | Frozen |
| Classifier head | `Flatten` + `Dense(2, softmax)` |
| Optimizer | SGD |
| Learning rate | `0.01` |
| Loss | Categorical crossentropy |
| Batch size | `16` |
| Epochs | `1` |
| Augmentation | Enabled |

Training parameters are stored in `params.yaml`.

## Pipeline

Run the complete pipeline:

```bash
uv run python main.py
```

Run stages separately:

```bash
uv run python src/chicken_classifier/pipeline/stage_01_data_ingestion.py
uv run python src/chicken_classifier/pipeline/stage_02_prepare_base_model.py
uv run python src/chicken_classifier/pipeline/stage_03_training.py
uv run python src/chicken_classifier/pipeline/stage_04_evaluation.py
```

The pipeline generates:

```text
artifacts/data_ingestion/Chicken-fecal-images
artifacts/prepare_base_model/base_model.h5
artifacts/prepare_base_model/base_model_updated.h5
artifacts/training/model.h5
scores.json
logs/running_logs.log
```

## DVC Commands

The project includes `dvc.yaml` for stage reproduction:

```bash
uv run dvc repro
uv run dvc dag
```

## Logs

The project logs every stage to `logs/running_logs.log` and also prints logs to the terminal.

![Running logs](docs/images/running_logs.png)

Log format:

```text
[%(asctime)s: %(levelname)s: %(module)s: %(message)s]
```

## Setup

Install dependencies:

```bash
uv sync
```

TensorFlow works best here with Python 3.10 or 3.11. This project includes `.python-version` set to `3.11`.

```bash
uv python install 3.11
uv sync --python 3.11
```

## Project Layout

```text
.
├── config/
│   └── config.yaml
├── docs/
│   └── images/
├── src/
│   └── chicken_classifier/
│       ├── components/
│       ├── config/
│       ├── constants/
│       ├── entity/
│       ├── pipeline/
│       └── utils/
├── static/
├── templates/
├── app.py
├── dvc.yaml
├── main.py
├── params.yaml
└── pyproject.toml
```

## Validation

Compile the source:

```bash
uv run python -m compileall src app.py main.py
```

Run data ingestion:

```bash
uv run python src/chicken_classifier/pipeline/stage_01_data_ingestion.py
```
