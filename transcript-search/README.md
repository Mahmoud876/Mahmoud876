# Transcript Search

**Where in a recording did someone say that?** This small retrieval-augmented generation (RAG) demo returns a source ID, timestamp and exact excerpt alongside a local model’s answer. The sample corpus contains ten fictional English and Arabic clips.

## Run locally

Use Python 3.10+ with SQLite FTS5. Run these commands from this directory. The default search needs no model, keys or packages.

```sh
python search.py "When is the first ferry?"
python search.py "متى يفتح السوق الليلي؟"
python -m unittest -v
```

For answer generation, run Ollama locally with an installed model. Set `OLLAMA_MODEL` to its name and rerun the query.

```sh
# macOS or Linux
OLLAMA_MODEL=gemma3 python search.py "When is the first ferry?"
```

```powershell
# PowerShell
$env:OLLAMA_MODEL = "gemma3"
python search.py "When is the first ferry?"
```

Sample local output with Gemma 3

```text
06:45
[harbor@01:16] The first ferry from East Pier leaves at 06:45. Bikes travel free.
```

## Design decisions

1. [Tokenize and rank](search.py) the question against an in-memory FTS5 index. SQLite's default BM25 ranking returns up to three passages. The original text stays intact for display.
2. Pass only these passages to the local model. If the query has no matches, skip generation. The model can also return an empty source list to abstain.
3. Validate each returned key against the retrieved passages. A citation can identify a real passage while the answer is still wrong, so the reader sees the quote.

[Tests](test_search.py) check the top result for six questions, missing evidence, malformed searches, abstention and invented references. Model tests use a stub for repeatability. The six questions measure only this small fixture.

To try another corpus, edit [clips.json](clips.json). Each entry contains a recording ID, a timestamp and text. Keep each ID and timestamp pair unique. Search is lexical. Arabic and English questions work against matching text in the same language. Cross-language search would need translation or multilingual embeddings.
