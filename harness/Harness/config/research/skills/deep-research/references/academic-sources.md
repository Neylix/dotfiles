# Academic sources

Use these public APIs for scientific and medical questions before falling back to search snippets. None needs an API key for light use. Respect rate limits and retry after a delay on 429.

For every paper, record the title, authors, year or publication date, DOI or canonical URL, study type, and peer-review status. Mark preprints as preprints. Check for retraction or a newer version before relying on a claim.

## OpenAlex

Use OpenAlex for discovery, citation counts, open-access links, and retraction status.

Search works:

```sh
curl -sG "https://api.openalex.org/works" \
  --data-urlencode "search=<terms>" \
  --data-urlencode "per-page=10" \
  --data-urlencode "select=id,doi,title,publication_year,publication_date,cited_by_count,is_retracted,open_access,primary_location"
```

Recent works only:

```sh
curl -sG "https://api.openalex.org/works" \
  --data-urlencode "search=<terms>" \
  --data-urlencode "filter=from_publication_date:2024-01-01" \
  --data-urlencode "sort=cited_by_count:desc" \
  --data-urlencode "per-page=10"
```

- Add `mailto=<email>` to join the polite pool when you have an email to give.
- Use `filter=cites:<openalex-id>` to find citing works and `referenced_works` for backward citation chasing.
- `open_access.oa_url` points to a free full text when one exists.
- The abstract is stored as `abstract_inverted_index`. Read it through the DOI page or reconstruct the sentence order from the index.
- Check `is_retracted` before citing a work.

## Semantic Scholar

Use Semantic Scholar for paper metadata, abstracts, authors, and open-access PDF links.

```sh
curl -sG "https://api.semanticscholar.org/graph/v1/paper/search" \
  --data-urlencode "query=<terms>" \
  --data-urlencode "limit=10" \
  --data-urlencode "fields=title,abstract,year,publicationDate,citationCount,authors,externalIds,url,openAccessPdf"
```

Look up a DOI directly:

```sh
curl -s "https://api.semanticscholar.org/graph/v1/paper/DOI:<doi>?fields=title,abstract,year,publicationDate,citationCount,authors,externalIds,url,openAccessPdf"
```

The unauthenticated pool is shared and often returns 429. Fall back to OpenAlex or retry after a delay. Read the abstract for screening, then read the full text before relying on methods or numbers.

## arXiv

Use arXiv for preprints in computer science, mathematics, physics, and adjacent fields. A preprint is not peer reviewed.

```sh
curl -sL "https://export.arxiv.org/api/query?search_query=all:%22<terms>%22&max_results=10&sortBy=relevance"
```

The response is Atom XML. Read the entries for `id`, `title`, `published`, `summary`, and links. Check OpenAlex or Semantic Scholar for a later published version with a DOI.

## PubMed and Europe PMC

Use PubMed for biomedical and clinical work. Search first, then fetch summaries or abstracts.

```sh
curl -sG "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi" \
  --data-urlencode "db=pubmed" \
  --data-urlencode "term=<terms>" \
  --data-urlencode "retmode=json" \
  --data-urlencode "retmax=10"
```

Read `.esearchresult.idlist` with `jq`, then fetch summaries:

```sh
curl -sG "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi" \
  --data-urlencode "db=pubmed" \
  --data-urlencode "id=<id1,id2>" \
  --data-urlencode "retmode=json"
```

For abstracts and publication types, use `efetch.fcgi` with `retmode=xml`. Check the publication type, retraction notices, and dates.

Europe PMC has a JSON search and open-access full text:

```sh
curl -sG "https://www.ebi.ac.uk/europepmc/webservices/rest/search" \
  --data-urlencode "query=<terms>" \
  --data-urlencode "format=json" \
  --data-urlencode "pageSize=10" \
  --data-urlencode "resultType=core"
```

For an open-access paper, read the full text at `https://www.ebi.ac.uk/europepmc/webservices/rest/<PMCID>/fullTextXML`.

Use English queries and include synonyms or MeSH terms. Separate reviews and meta-analyses from single studies. Check funding, conflicts of interest, and whether the population matches the user's case.

## DOI and Crossref

Resolve a DOI at `https://doi.org/<doi>`. For citation metadata, use:

```sh
curl -s "https://api.crossref.org/works/<doi>" | jq '.message | {title, author, published, "container-title", URL, "update-to"}'
```

`update-to` can reveal corrections or retractions. The DOI page and the publisher page remain the canonical source.

## Reading full text

Prefer the full text for methods, sample size, and results. Use the abstract only to screen candidates. Fetch the PDF or HTML to `/tmp/opencode/` when needed and read it there. Mark any claim that comes from an abstract alone.

## Scientific search habits

- Start broad in English, then narrow by date, study type, and population.
- Search for reviews to map the field, then go to the primary studies they cite.
- Chase citations forward with OpenAlex citing works.
- Run a counter-search for criticism, failed replications, or conflicts.
- Treat industry-funded studies and press releases as leads, not conclusions.
- Never cite a paper you did not open. Never invent a DOI or a quote.
