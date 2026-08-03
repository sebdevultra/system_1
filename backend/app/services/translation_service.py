from typing import Any

from app.config.settings import settings
from app.core.exceptions import TranslationServiceError


class TranslationService:
    """Traducción gratuita vía googletrans (sin API key, con límites de tasa)."""

    def __init__(self) -> None:
        self._translator: Any | None = None

    @property
    def translator(self) -> Any:
        if self._translator is None:
            try:
                from googletrans import Translator

                self._translator = Translator()
            except Exception as exc:
                raise TranslationServiceError(
                    f"No se pudo inicializar el traductor: {exc}"
                ) from exc
        return self._translator

    def translate(self, text: str, destination: str | None = None) -> str:
        dest = destination or settings.destination_language
        try:
            result = self.translator.translate(text, dest=dest)
            return result.text or text
        except Exception as exc:
            raise TranslationServiceError(
                f"No fue posible traducir el texto: {exc}"
            ) from exc