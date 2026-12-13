#!/usr/bin/env python3
"""Synkroniserer ord/ledetråd-par fra krydsord.db til dictionary_pairs i Supabase."""

import argparse
import json
import os
import sqlite3
import sys
import urllib.error
import urllib.request

BATCH_SIZE = 1000


def supabase_request(url: str, key: str, method: str, data: bytes | None = None, extra_headers: dict | None = None) -> None:
    headers = {
        "apikey": key,
        "Content-Type": "application/json",
    }
    if not key.startswith("sb_"):
        headers["Authorization"] = f"Bearer {key}"
    if extra_headers:
        headers.update(extra_headers)

    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            resp.read()
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"HTTP {e.code} ved {method} {url}: {body}") from e


def load_pairs(db_path: str) -> list[dict[str, str]]:
    conn = sqlite3.connect(db_path)
    try:
        rows = conn.execute(
            """
            SELECT DISTINCT w.word, c.clue_text
            FROM word_clues wc
            JOIN words w ON w.id = wc.word_id
            JOIN clues c ON c.id = wc.clue_id
            WHERE w.word IS NOT NULL AND c.clue_text IS NOT NULL
            ORDER BY w.word, c.clue_text
            """
        ).fetchall()
    finally:
        conn.close()

    return [{"word": w, "clue": c} for w, c in rows]


def main() -> None:
    parser = argparse.ArgumentParser(description="Synkronisér krydsord.db til Supabase dictionary_pairs.")
    parser.add_argument("db", nargs="?", default="krydsord.db", help="Sti til krydsord.db (standard: krydsord.db)")
    args = parser.parse_args()

    supabase_url = os.environ.get("SUPABASE_URL", "").rstrip("/")
    supabase_key = os.environ.get("SUPABASE_SECRET_KEY") or os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "")

    if not supabase_url or not supabase_key:
        sys.exit("Mangler miljøvariabler: sæt SUPABASE_URL og SUPABASE_SECRET_KEY (eller SUPABASE_SERVICE_ROLE_KEY).")

    if not os.path.isfile(args.db):
        sys.exit(f"Fandt ikke databasen: {args.db}")

    pairs = load_pairs(args.db)
    print(f"Indlæste {len(pairs)} unikke ord/ledetråd-par fra {args.db}.")

    endpoint = f"{supabase_url}/rest/v1/dictionary_pairs"

    print("Tømmer eksisterende rækker i dictionary_pairs...")
    supabase_request(f"{endpoint}?id=gt.0", supabase_key, "DELETE")

    total = len(pairs)
    for start in range(0, total, BATCH_SIZE):
        batch = pairs[start : start + BATCH_SIZE]
        payload = json.dumps(batch, ensure_ascii=False).encode("utf-8")
        supabase_request(
            endpoint,
            supabase_key,
            "POST",
            data=payload,
            extra_headers={"Prefer": "resolution=ignore-duplicates,return=minimal"},
        )
        done = min(start + BATCH_SIZE, total)
        print(f"Uploadet {done}/{total}...")

    print("Færdig.")


if __name__ == "__main__":
    main()