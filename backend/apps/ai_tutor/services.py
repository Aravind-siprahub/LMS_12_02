import random
import time

class MockAIService:
    """
    A specific, consistent mock AI service for development.
    Simulates latency and provides context-aware (but fake) responses.
    """

    @staticmethod
    def get_response(message, context=None):
        """
        Generates a mock response based on keywords in the message.
        """
        message = message.lower()
        
        # Simulate thinking time
        time.sleep(1)

        if "summary" in message or "summarize" in message:
            return {
                "text": "Here's a summary of the current module:\n\n1. **Key Concepts**: We covered the foundational elements of this topic.\n2. **Practical Application**: You learned how to apply these concepts in real-world scenarios.\n3. **Next Steps**: The next video will dive deeper into advanced techniques.\n\nIs there anything specific you'd like me to elaborate on?"
            }
        
        if "explain" in message:
            return {
                "text": "Certainly! Let me break that down.\n\nThe concept you're asking about is fundamental to understanding the course. ideally, you should think of it as a building block. \n\n*   **Input**: What you provide to the system.\n*   **Process**: How the system transforms that input.\n*   **Output**: The final result.\n\nDoes that help clarify things?"
            }
        
        if "quiz" in message or "test" in message:
            return {
                "text": "I can help you prepare for the quiz! \n\nHere's a practice question:\n*What is the primary function of the component we just discussed?*\n\nA) To store data\nB) To render the UI\nC) To handle network requests\n\n(Type A, B, or C to answer!)"
            }
            
        if "hello" in message or "hi" in message:
            return {
                "text": "Hello! I'm your AI Study Companion. I can help you summarize videos, explain complex topics, or quiz you on what you've just learned. What can I do for you today?"
            }

        # Default Fallback
        return {
            "text": "That's an interesting question. Based on the current video content, I recommend focusing on the second section where the instructor discusses this in detail. \n\nWould you like me to generate a quick quiz to test your understanding of this topic?"
        }
