from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status

from .services import generate_roadmap


#Roadmap main key here


@api_view(["POST"])
def generate_roadmap_view(request):

    goal = request.data.get("goal")
    level = request.data.get("level")
    hours_per_week = request.data.get("hours_per_week")

    if not goal or not level or not hours_per_week:
        return Response(
            {"error": "goal, level and hours_per_week are required."},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        roadmap = generate_roadmap(
            goal,
            level,
            hours_per_week
        )

        return Response(
            {
                "roadmap": roadmap
            },
            status=status.HTTP_200_OK
        )

    except Exception as e:
        return Response(
            {
                "error": str(e)
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )