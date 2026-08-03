from fastapi import APIRouter, Depends, HTTPException, status

from app.config.settings import settings
from app.core.exceptions import TokenSaverError
from app.models.token_analysis import ComparisonResult, OptimizeRequest
from app.services.token_service import TokenAnalyzer
from app.services.translation_service import TranslationService
from app.utils.validators import validate_text

router = APIRouter(prefix="/api", tags=["optimize"])


def get_token_analyzer() -> TokenAnalyzer:
    return TokenAnalyzer()


def get_translation_service() -> TranslationService:
    return TranslationService()


def estimate_cost(token_count: int) -> float:
    """Costo estimado de entrada según precio por millón de tokens."""
    price = settings.input_price_per_million
    return round((token_count / 1_000_000) * price, 6)


@router.get("/health", response_model=dict[str, str])
def health() -> dict[str, str]:
    return {
        "status": "ok",
        "app": settings.app_name,
        "version": settings.app_version,
    }


@router.post("/optimize", response_model=ComparisonResult)
def optimize(
    payload: OptimizeRequest,
    analyzer: TokenAnalyzer = Depends(get_token_analyzer),
    translator: TranslationService = Depends(get_translation_service),
) -> ComparisonResult:
    try:
        text = validate_text(payload.text)
    except TokenSaverError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        ) from exc

    try:
        original = analyzer.analyze(text, "Español")
        translated_text = translator.translate(text)
        translated = analyzer.analyze(translated_text, "Inglés")
    except TokenSaverError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=str(exc),
        ) from exc

    winner = translated if translated.token_count < original.token_count else original

    tokens_saved = original.token_count - winner.token_count
    savings_percent = (
        (tokens_saved / original.token_count * 100) if original.token_count else 0.0
    )
    original_cost = estimate_cost(original.token_count)
    winner_cost = estimate_cost(winner.token_count)

    return ComparisonResult(
        original=original,
        translated=translated,
        winner=winner,
        savings_percent=round(savings_percent, 1),
        tokens_saved=tokens_saved,
        original_cost=original_cost,
        winner_cost=winner_cost,
        cost_saved=round(original_cost - winner_cost, 6),
    )