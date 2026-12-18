from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Creators API"
    environment: str = "development"
    database_url: str = "sqlite:///./creators.db"
    cors_origins: str = "http://localhost:5173"
    auth_required: bool = False
    firebase_service_account_json: str = ""
    firebase_service_account_path: str = ""
    model_config = SettingsConfigDict(
        env_file=".env", extra="ignore", case_sensitive=False
    )

    @property
    def allowed_origins(self) -> list[str]:
        return [
            origin.strip() for origin in self.cors_origins.split(",") if origin.strip()
        ]


settings = Settings()
