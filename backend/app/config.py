from pathlib import Path

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    ANTHROPIC_API_KEY: str = ""
    OPENAI_API_KEY: str = ""
    DEEPSEEK_API_KEY: str = ""
    MIMO_API_KEY: str = ""
    QWEN_API_KEY: str = ""
    STORAGE_DIR: str = "./app/storage"
    DATABASE_URL: str = "sqlite+aiosqlite:///./app/storage/app.db"
    MAX_UPLOAD_SIZE_MB: int = 20
    ALLOWED_EXTENSIONS: set[str] = {"jpg", "jpeg", "png", "gif", "webp", "pdf"}

    model_config = {"env_file": ".env", "extra": "ignore"}

    @property
    def storage_path(self) -> Path:
        return Path(self.STORAGE_DIR).resolve()


settings = Settings()
