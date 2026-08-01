from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """
    Application settings, loaded from environment variables
    (and a local .env file, if present) with sensible
    local-dev defaults.
    """

    APP_ENV: str = "development"
    PORT: int = 8000
    DATABASE_URL: str = "postgresql://civicresolve_user:change_this_password@localhost:5432/civicresolve"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
    )


settings = Settings()