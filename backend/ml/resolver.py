"""
Face recognition resolver.
Combines detection, embedding, and matching to identify faces.
"""

from .detector import FaceDetector
from .embedding import EmbeddingGenerator
from .matcher import SimilarityMatcher
import logging

logger = logging.getLogger(__name__)


class FaceRecognitionResolver:
    """
    High-level face recognition orchestrator.
    Handles the complete pipeline from image to identity.
    """
    
    def __init__(self, config=None):
        """
        Initialize face recognition resolver.
        
        Args:
            config: Configuration object with settings
        """
        self.config = config
        
        # Initialize sub-components
        confidence = getattr(config, 'FACE_DETECTION_CONFIDENCE', 0.5) if config else 0.5
        self.detector = FaceDetector(confidence_threshold=confidence)
        
        self.embedding_generator = EmbeddingGenerator(model_name='Facenet512')
        
        threshold = getattr(config, 'RECOGNITION_THRESHOLD', 0.6) if config else 0.6
        self.matcher = SimilarityMatcher(threshold=threshold)
    
    def extract_and_embed_face(self, image):
        """
        Extract face from image and generate embedding.
        
        Args:
            image: numpy array or file path
        
        Returns:
            Tuple (embedding: numpy array or None, face_data: dict or None, error: str or None)
        """
        try:
            # Detect face
            is_valid, message, face_data = self.detector.validate_single_face(image)
            
            if not is_valid:
                return None, None, message
            
            # Extract face image
            try:
                face_image = face_data['face']
            except:
                return None, None, "Could not extract face region"
            
            # Generate embedding
            try:
                embedding = self.embedding_generator.generate_embedding(face_image)
                return embedding, face_data, None
            except Exception as e:
                return None, None, f"Failed to generate embedding: {str(e)}"
        
        except Exception as e:
            logger.error(f"Extract and embed error: {e}")
            return None, None, f"Error: {str(e)}"
    
    def recognize_identity(self, image, registered_users):
        """
        Recognize identity of person in image by matching against registered users.
        
        Args:
            image: numpy array or file path
            registered_users: list of User objects with face embeddings
        
        Returns:
            Tuple (user: User or None, confidence: float, message: str)
        """
        try:
            # Extract and embed the query face
            query_embedding, face_data, error = self.extract_and_embed_face(image)
            
            if error:
                return None, 0.0, error
            
            if query_embedding is None:
                return None, 0.0, "Could not process face"
            
            # Prepare candidate embeddings from registered users
            candidate_embeddings = []
            candidate_users = []
            
            for user in registered_users:
                if user.face_embedding:
                    try:
                        embedding = self.embedding_generator.json_to_embedding(user.face_embedding)
                        candidate_embeddings.append(embedding)
                        candidate_users.append(user)
                    except:
                        continue
            
            if not candidate_embeddings:
                return None, 0.0, "No registered face embeddings available"
            
            # Find best match
            best_index, distance, is_match = self.matcher.find_best_match(
                query_embedding, 
                candidate_embeddings
            )
            
            if not is_match:
                return None, distance, "Face not recognized"
            
            best_user = candidate_users[best_index]
            confidence = 1.0 - min(distance / self.matcher.threshold, 1.0)
            
            return best_user, confidence, f"Recognized: {best_user.name}"
        
        except Exception as e:
            logger.error(f"Recognition error: {e}")
            return None, 0.0, f"Recognition error: {str(e)}"
