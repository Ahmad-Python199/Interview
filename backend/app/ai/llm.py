import os
import logging
from typing import Optional
from langchain_core.language_models import BaseChatModel

from app.core.config import settings

logger = logging.getLogger(__name__)

def get_llm(temperature: float = 0.7, max_tokens: Optional[int] = None, use_pro: bool = False, api_key: Optional[str] = None, model: Optional[str] = None) -> BaseChatModel:
    """
    Returns a configured LangChain Chat model instance based on the environment variables
    or a dynamically overridden custom user API key.
    Supports OpenRouter, OpenAI, and Gemini (Google GenAI) in that priority.
    """
    # 1. Custom Overridden Key
    if api_key:
        api_key = api_key.strip()
        if api_key.startswith("sk-or-"):
            logger.info("Initializing OpenRouter chat model via custom user API key...")
            from langchain_openai import ChatOpenAI
            model_name = model or ("google/gemini-2.5-flash" if not use_pro else "google/gemini-2.5-pro")
            return ChatOpenAI(
                model=model_name,
                openai_api_base="https://openrouter.ai/api/v1",
                openai_api_key=api_key,
                temperature=temperature,
                max_tokens=max_tokens,
                default_headers={
                    "HTTP-Referer": "https://github.com/google-deepmind/antigravity",
                    "X-Title": "InterviewAI"
                }
            )
        elif api_key.startswith("sk-"):
            logger.info("Initializing OpenAI chat model via custom user API key...")
            from langchain_openai import ChatOpenAI
            model_name = model or ("gpt-4o-mini" if not use_pro else "gpt-4o")
            return ChatOpenAI(
                model=model_name,
                openai_api_key=api_key,
                temperature=temperature,
                max_tokens=max_tokens,
            )
        else:
            logger.info("Initializing Google Gemini chat model via custom user API key...")
            from langchain_google_genai import ChatGoogleGenerativeAI
            model_name = model or ("gemini-2.0-flash" if not use_pro else "gemini-2.5-pro")
            return ChatGoogleGenerativeAI(
                model=model_name,
                google_api_key=api_key,
                temperature=temperature,
                max_output_tokens=max_tokens or 1024,
            )

    # 2. Standard Environment Keys
    openrouter_key = settings.OPENROUTER_API_KEY or os.environ.get("OPENROUTER_API_KEY", "")
    openai_key = settings.OPENAI_API_KEY or os.environ.get("OPENAI_API_KEY", "")
    
    # If the OpenAI key starts with sk-or-, it's actually an OpenRouter key
    is_openrouter = openrouter_key != "" or openai_key.startswith("sk-or-")
    active_key = openrouter_key if openrouter_key else openai_key
    
    if is_openrouter and active_key:
        logger.info("Initializing OpenRouter chat model...")
        from langchain_openai import ChatOpenAI
        model = "google/gemini-2.5-flash" if not use_pro else "google/gemini-2.5-pro"
        return ChatOpenAI(
            model=model,
            openai_api_base="https://openrouter.ai/api/v1",
            openai_api_key=active_key,
            temperature=temperature,
            max_tokens=max_tokens,
            default_headers={
                "HTTP-Referer": "https://github.com/google-deepmind/antigravity",
                "X-Title": "InterviewAI"
            }
        )
        
    if openai_key and not openai_key.startswith("sk-or-"):
        logger.info("Initializing OpenAI chat model...")
        from langchain_openai import ChatOpenAI
        model = "gpt-4o-mini" if not use_pro else "gpt-4o"
        return ChatOpenAI(
            model=model,
            openai_api_key=openai_key,
            temperature=temperature,
            max_tokens=max_tokens,
        )

    google_key = settings.GOOGLE_API_KEY or os.environ.get("GOOGLE_API_KEY", "")
    if google_key:
        logger.info("Initializing Google Gemini chat model...")
        from langchain_google_genai import ChatGoogleGenerativeAI
        model = "gemini-2.0-flash" if not use_pro else "gemini-2.5-pro"
        return ChatGoogleGenerativeAI(
            model=model,
            google_api_key=google_key,
            temperature=temperature,
            max_output_tokens=max_tokens or 1024,
        )

    raise ValueError("No valid AI API provider keys found in environment. Please configure OPENROUTER_API_KEY, OPENAI_API_KEY, or GOOGLE_API_KEY in your .env file.")
