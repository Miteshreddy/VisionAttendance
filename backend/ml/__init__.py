"""ML/CV services module."""

from .detector import FaceDetector
from .embedding import EmbeddingGenerator
from .matcher import SimilarityMatcher
from .resolver import FaceRecognitionResolver

__all__ = [
    'FaceDetector',
    'EmbeddingGenerator',
    'SimilarityMatcher',
    'FaceRecognitionResolver',
]
