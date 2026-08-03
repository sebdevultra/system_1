from app.config.settings import settings
from app.core.exceptions import ValidationError


def validate_text(text: str) -> str:
    """Limpia y valida el texto de entrada antes de procesarlo."""
    cleaned = text.strip()
    if not cleaned:
        raise ValidationError("Debe ingresar algún texto.")
    if len(cleaned) > settings.max_text_length:
        raise ValidationError(
            f"El texto excede el máximo de {settings.max_text_length} caracteres."
        )
    return cleaned