class TokenSaverError(Exception):
    """Error base del dominio."""


class TokenizationError(TokenSaverError):
    """Error durante el conteo de tokens."""


class TranslationServiceError(TokenSaverError):
    """Error durante la traducción."""


class ValidationError(TokenSaverError):
    """Entrada inválida."""