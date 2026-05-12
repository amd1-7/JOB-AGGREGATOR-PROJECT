from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    clerk_jwks_url: str
    ia_url: str = "http://localhost:8001"
    ia_secret: str
    wlv_api_key: str
    cors_origins: str = "http://localhost:3000"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")


settings = Settings()
