import pytest

from app.core.exceptions import TokenizationError
from app.services.token_service import TokenAnalyzer


@pytest.fixture(scope="module")
def analyzer() -> TokenAnalyzer:
    return TokenAnalyzer()


def test_token_count_es(analyzer: TokenAnalyzer) -> None:
    result = analyzer.analyze("Hola mundo", "Español")
    assert result.language == "Español"
    assert result.token_count > 0
    assert result.text == "Hola mundo"


def test_token_count_empty(analyzer: TokenAnalyzer) -> None:
    result = analyzer.analyze("", "Español")
    assert result.token_count == 0


def test_invalid_encoding() -> None:
    with pytest.raises(TokenizationError):
        TokenAnalyzer(encoding_name="no-existe").analyze("texto", "Español")