import tiktoken

from app.config.settings import settings
from app.core.exceptions import TokenizationError
from app.models.token_analysis import TokenAnalysis


class TokenAnalyzer:
    """Cuenta tokens usando un encoding concreto de tiktoken."""

    def __init__(self, encoding_name: str | None = None) -> None:
        self.encoding_name = encoding_name or settings.encoding_name
        self._encoder: tiktoken.Encoding | None = None

    @property
    def encoder(self) -> tiktoken.Encoding:
        if self._encoder is None:
            try:
                self._encoder = tiktoken.get_encoding(self.encoding_name)
            except Exception as exc:
                raise TokenizationError(
                    f"No se pudo cargar el encoding '{self.encoding_name}': {exc}"
                ) from exc
        return self._encoder

    def analyze(self, text: str, language: str) -> TokenAnalysis:
        try:
            tokens = self.encoder.encode(text)
            return TokenAnalysis(
                language=language,
                text=text,
                token_count=len(tokens),
            )
        except TokenizationError:
            raise
        except Exception as exc:
            raise TokenizationError(str(exc)) from exc