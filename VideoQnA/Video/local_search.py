"""Dependency-free evidence search for a low-resource learning session.

This is lexical retrieval, not an AI answer or multilingual semantic search.
"""
from dataclasses import dataclass
import re
from collections import Counter

DEMO = """Gradient descent is an optimization algorithm used to minimize a loss function. The learning rate controls the size of each update. A large learning rate can overshoot the minimum; a very small one can make training slow.

Backpropagation computes gradients of the loss with respect to model parameters using the chain rule. Gradient descent uses those gradients to update the parameters. Backpropagation and gradient descent are different operations.

Overfitting happens when a model learns training data too closely and performs poorly on unseen data. Validation data helps detect overfitting. Regularization and early stopping can help improve generalization."""

@dataclass(frozen=True)
class Excerpt:
    page_content: str

def terms(text):
    # Unicode-aware, retaining combining marks in Indic languages.
    import unicodedata
    normalized = unicodedata.normalize("NFC", text.casefold())
    return Counter("".join(c if c.isalnum() or unicodedata.category(c).startswith("M") else " " for c in normalized).split())

class LocalIndex:
    def __init__(self, text):
        if not isinstance(text, str) or not text.strip():
            raise ValueError("Enter a non-empty transcript.")
        self.documents = []
        for paragraph in re.split(r"\n\s*\n", text.strip()):
            words = paragraph.split()
            for start in range(0, len(words), 100):
                window = words[start:start+120]
                if window:
                    self.documents.append(Excerpt(" ".join(window)))
                if start + 120 >= len(words):
                    break
        self._terms = [terms(d.page_content) for d in self.documents]

    def similarity_search(self, query, k=6):
        if k <= 0:
            return []
        q = terms(query)
        if not q:
            return []
        ranked = sorted(range(len(self.documents)), key=lambda i: -sum((q & self._terms[i]).values()))
        return [self.documents[i] for i in ranked if q & self._terms[i]][:k]

    def overview(self, k=6):
        count = len(self.documents)
        n = min(k, count)
        return [self.documents[round(i*(count-1)/max(1,n-1))] for i in range(n)]
