from pydantic import BaseModel, Field


class TokenAnalysis(BaseModel):
    """Análisis de tokens de un texto en un idioma concreto."""

    language: str
    text: str
    token_count: int = Field(ge=0)


class OptimizeRequest(BaseModel):
    """Petición de optimización: solo el texto del prompt."""

    text: str = Field(..., min_length=1)


class ComparisonResult(BaseModel):
    """Resultado de comparar original (ES) vs traducido (EN)."""

    original: TokenAnalysis
    translated: TokenAnalysis
    winner: TokenAnalysis
    savings_percent: float = Field(ge=0)
    tokens_saved: int = Field(ge=0)
    original_cost: float = Field(ge=0)
    winner_cost: float = Field(ge=0)
    cost_saved: float = Field(ge=0)