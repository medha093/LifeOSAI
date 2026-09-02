from rest_framework.response import Response
from rest_framework import status
from rest_framework.views import exception_handler


def api_response(success=True, message="", data=None, errors=None, status_code=status.HTTP_200_OK):
    """
    Standardized API response wrapper according to LifeOS AI specifications.
    """
    payload = {
        "success": success,
        "message": message,
    }
    if data is not None:
        payload["data"] = data
    if errors is not None:
        payload["errors"] = errors
    elif not success and errors is None:
        payload["errors"] = {}

    return Response(payload, status=status_code)


def custom_exception_handler(exc, context):
    """
    Custom DRF exception handler to ensure standard {success, message, errors} format.
    """
    response = exception_handler(exc, context)

    if response is not None:
        error_msg = "An error occurred"
        if isinstance(response.data, dict):
            if "detail" in response.data:
                error_msg = str(response.data["detail"])
            elif len(response.data) > 0:
                first_key = next(iter(response.data))
                first_val = response.data[first_key]
                if isinstance(first_val, list) and len(first_val) > 0:
                    error_msg = f"{first_key}: {first_val[0]}"
                else:
                    error_msg = f"{first_key}: {first_val}"
        elif isinstance(response.data, list) and len(response.data) > 0:
            error_msg = str(response.data[0])

        custom_data = {
            "success": False,
            "message": error_msg,
            "errors": response.data if isinstance(response.data, dict) else {"non_field_errors": response.data}
        }
        response.data = custom_data

    return response
