"""
Face similarity matching service.
Compares face embeddings to determine if they match.
"""

import numpy as np
from scipy.spatial.distance import euclidean, cosine
import logging

logger = logging.getLogger(__name__)


class SimilarityMatcher:
    """Matches faces by comparing embeddings."""
    
    def __init__(self, threshold=0.6, method='euclidean'):
        """
        Initialize similarity matcher.
        
        Args:
            threshold: Distance threshold for match (model dependent)
            method: 'euclidean' or 'cosine'
        """
        self.threshold = threshold
        self.method = method
    
    def calculate_distance(self, embedding1, embedding2):
        """
        Calculate distance between two embeddings.
        
        Args:
            embedding1: numpy array
            embedding2: numpy array
        
        Returns:
            float: Distance value
        """
        try:
            if self.method == 'cosine':
                return cosine(embedding1, embedding2)
            else:  # euclidean
                return euclidean(embedding1, embedding2)
        except Exception as e:
            logger.error(f"Distance calculation error: {e}")
            return float('inf')
    
    def is_match(self, embedding1, embedding2, threshold=None):
        """
        Check if two embeddings match.
        
        Args:
            embedding1: numpy array
            embedding2: numpy array
            threshold: Override default threshold
        
        Returns:
            bool: True if match, False otherwise
        """
        if threshold is None:
            threshold = self.threshold
        
        distance = self.calculate_distance(embedding1, embedding2)
        return distance < threshold
    
    def find_best_match(self, query_embedding, candidate_embeddings, threshold=None):
        """
        Find the best matching embedding from candidates.
        
        Args:
            query_embedding: numpy array (query face)
            candidate_embeddings: list of numpy arrays (candidates)
            threshold: Override default threshold
        
        Returns:
            Tuple (best_index: int or None, best_distance: float, is_match: bool)
        """
        if threshold is None:
            threshold = self.threshold
        
        if not candidate_embeddings:
            return None, float('inf'), False
        
        best_index = None
        best_distance = float('inf')
        
        for idx, candidate_embedding in enumerate(candidate_embeddings):
            distance = self.calculate_distance(query_embedding, candidate_embedding)
            
            if distance < best_distance:
                best_distance = distance
                best_index = idx
        
        is_match = best_distance < threshold
        return best_index, best_distance, is_match
