import json
import random

def generate_quiz_from_transcript(transcript: str, num_questions: int = 5) -> list[dict]:
    """
    Simulates AI generation of quiz questions from a transcript.
    In a real scenario, this would call OpenAI or another LLM API.
    """
    
    # Mocking AI response
    # In production, replace this with an actual API call to an LLM
    
    questions = []
    
    # Generic templates for mock questions
    templates = [
        {
            "text": "What is the main topic discussed in the video?",
            "options": ["Python", "Java", "C++", "JavaScript"],
            "correct": "A"
        },
        {
            "text": "Which framework is mentioned?",
            "options": ["Django", "Flask", "FastAPI", "Pyramid"],
            "correct": "A"
        },
        {
            "text": "What is the complexity of the algorithm?",
            "options": ["O(1)", "O(n)", "O(log n)", "O(n^2)"],
            "correct": "B"
        },
         {
            "text": "Which database is recommended?",
            "options": ["PostgreSQL", "MySQL", "SQLite", "Oracle"],
            "correct": "A"
        },
         {
            "text": "What is the best practice mentioned?",
            "options": ["DRY", "WET", "KISS", "YAGNI"],
            "correct": "A"
        }
    ]
    
    # Shuffle and select templates
    msg_templates = random.sample(templates, min(num_questions, len(templates)))

    for i, t in enumerate(msg_templates):
        questions.append({
            "question": t["text"],
            "option_a": t["options"][0],
            "option_b": t["options"][1],
            "option_c": t["options"][2],
            "option_d": t["options"][3],
            "correct_answer": t["correct"],
            "difficulty": random.choice(['easy', 'medium', 'hard'])
        })
        
    return questions
