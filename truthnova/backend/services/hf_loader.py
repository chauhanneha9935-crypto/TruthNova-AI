"""
TruthNova AI — Fast Local-First HuggingFace Model Loader
Attempts local cache loading first to avoid slow Hub HEAD requests,
falling back to online download only if the model is not yet cached.
"""

import logging
import torch

logger = logging.getLogger("truthnova.hf_loader")

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"


def load_hf_local_first(loader_cls, model_name: str, **kwargs):
    """Load a HuggingFace model/tokenizer/processor from local cache first, falling back to Hub."""
    try:
        return loader_cls.from_pretrained(model_name, local_files_only=True, **kwargs)
    except Exception:
        logger.info(f"Model '{model_name}' not in local cache; fetching from HuggingFace Hub...")
        return loader_cls.from_pretrained(model_name, **kwargs)
