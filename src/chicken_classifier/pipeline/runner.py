from chicken_classifier import logger
from chicken_classifier.pipeline.stage_01_data_ingestion import (
    DataIngestionTrainingPipeline,
)
from chicken_classifier.pipeline.stage_02_prepare_base_model import (
    PrepareBaseModelTrainingPipeline,
)
from chicken_classifier.pipeline.stage_03_training import ModelTrainingPipeline
from chicken_classifier.pipeline.stage_04_evaluation import EvaluationPipeline


def run_stage(stage_name: str, pipeline):
    try:
        logger.info("*******************")
        logger.info(f">>>>>> stage {stage_name} started <<<<<<")
        pipeline.main()
        logger.info(f">>>>>> stage {stage_name} completed <<<<<<\n\nx==========x")
    except Exception as e:
        logger.exception(e)
        raise e


def run_pipeline():
    stages = [
        ("Data Ingestion stage", DataIngestionTrainingPipeline()),
        ("Prepare base model", PrepareBaseModelTrainingPipeline()),
        ("Training", ModelTrainingPipeline()),
        ("Evaluation stage", EvaluationPipeline()),
    ]

    for stage_name, pipeline in stages:
        run_stage(stage_name, pipeline)
