from openai import OpenAI
from django.conf import settings


client = OpenAI(api_key=settings.OPENAI_API_KEY)

# API Key Yaha Nahi Hai ! 


def generate_roadmap(goal, level, hours_per_week):
    prompt = f"""
You are an expert learning roadmap designer.

Create a personalized learning roadmap for:

Goal: {goal}
Current Level: {level}
Available Study Time: {hours_per_week} hours per week

Return the roadmap in a clear structured format with:
1. Learning phases
2. Topics in each phase
3. Recommended order
4. Estimated duration
5. Practical projects
6. Final project

Keep it realistic and beginner-friendly.
"""

    response = client.responses.create(
        model="gpt-5.6-luna",
        input=prompt,
    )

    return response.output_text