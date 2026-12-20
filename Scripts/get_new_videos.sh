#!/bin/bash
#
# Copyright 2026 Kevin Tyson
# SPDX-License-Identifier: Apache-2.0
#
# get_new_videos.sh - find the Claremont School Board / SAU 6 / committee
# recordings that are in neither Input/Videos nor Input/Transcripts, and
# download them into Input/Videos as "<show id> <title>.mp4".
#
#     bash Scripts/get_new_videos.sh --list    show what is new, fetch nothing
#     bash Scripts/get_new_videos.sh           download it
#
# Safe to stop and re-run: a partial download (.part) resumes.
#
# Why this replaces the gallery-walking scripts: since November 2026 Cablecast
# puts a bot challenge in front of its gallery and show pages, so a script that
# reads them gets an empty page or HTTP 403. This one uses only the public JSON
# API (/cablecastapi/v1/shows), which lists every show with its MP4 address.
#
# Cablecast's robots.txt also asks crawlers to leave .mp4 files alone, and it
# has answered 403 to them at times. So this fetches only the meetings that are
# missing, one at a time, as plain curl, and if Cablecast refuses it stops and
# prints the page to open in a browser. It does not try to get around a refusal.
# ---------------------------------------------------------------------------
set -uo pipefail

SITE="https://reflect-claremont.cablecast.tv"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
VIDEOS="$ROOT/Input/Videos"
TRANSCRIPTS="$ROOT/Input/Transcripts"

# Catalog searches, then the title filter (same scope as the older scripts).
TERMS=("School Board" "SAU" "Committee" "Deliberative" "Budget")
INCLUDE='school board|\bs\.?a\.?u\.?\s*#?\s*6\b|\bsau board|school bud(get)? hearing|finance (committee|subcommittee)|budget.*(hearing|committee|workshop|study)|deliberative|policy committee|negotiations? committee|building committee|facilities committee|subcommittee'
EXCLUDE='graduation|commencement|class night|recognition night|holiday concert|spring concert|candidates? forum|funding fairness|restructuring discussion|open house|science fair|spelling bee|talent show|scholarship|kindergarten screening|preschool|8th grade|the last bake sale|portrait unveiling|your candidates|candidates for|sullivan county|county budget|board of commissioners|nh issues|state budget hearing|city (council )?budget hearing|city budget public hearing|cardinal perspective|\bpsa\b|sugar river report|election results|come join us|ballot guide|movement towards excellence|smarter balance|community forum|superintendent search'

# 15738: a City of Claremont committee, not a school body.
# 17574: Handbook Discussion 9/2/26, on hold until Kevin decides whether to keep it.
SKIP_IDS=" 15738 17574 "

LIST=0
case "${1:-}" in
  "") ;;
  --list) LIST=1 ;;
  *) awk 'NR > 1 && !/^#/ { exit } NR > 1' "$0"; exit 2 ;;
esac

command -v jq >/dev/null || { echo "jq is required (brew install jq)" >&2; exit 1; }
[ -d "$VIDEOS" ] && [ -d "$TRANSCRIPTS" ] || { echo "Input/Videos or Input/Transcripts not found under $ROOT" >&2; exit 1; }

# --- what we already have -------------------------------------------------
# Most files start with the show id. The few that do not are matched on the
# digits in the name, which are the meeting date ("... 81926.mp4.json").
have_files="$(ls "$VIDEOS" "$TRANSCRIPTS" | grep -v '\.part$')"
have_ids=" $(printf '%s\n' "$have_files" | sed -nE 's/^([0-9]{4,}) .*/\1/p' | tr '\n' ' ')"
have_dates=" $(printf '%s\n' "$have_files" | grep -vE '^[0-9]{4,} ' \
  | sed -E 's/(\.(mp4|json))+$//' | tr -cd '0-9\n' | grep . | tr '\n' ' ')"

# --- what Cablecast has ---------------------------------------------------
found="$(mktemp)"; trap 'rm -f "$found"' EXIT
echo "Checking the Cablecast catalog..."
for term in "${TERMS[@]}"; do
  curl -fsSG --max-time 90 --retry 2 "$SITE/cablecastapi/v1/shows" \
    --data-urlencode "search=$term" -d page_size=5000 -d include=vod >> "$found" \
    || { echo "The catalog search for \"$term\" failed, so this check would be incomplete. Try again later." >&2; exit 1; }
done

new="$(jq -rs --arg inc "$INCLUDE" --arg exc "$EXCLUDE" '
  (map(.vods[]?) | map(select(.vodState == "complete" and (.url // "" | endswith(".mp4"))))
     | map({key: (.show | tostring), value: .url}) | from_entries) as $mp4
  | map(.shows[]) | unique_by(.id) | reverse | .[]
  | select((.title | test($inc; "i")) and (.title | test($exc; "i") | not))
  | select($mp4[.id | tostring])
  | [.id, (.eventDate // "")[0:10], $mp4[.id | tostring], (.title | gsub("\\s+"; " ") | gsub("^ | $"; ""))]
  | @tsv' "$found")" || { echo "Cablecast's answer was not the JSON this script expects." >&2; exit 1; }

todo=()
while IFS=$'\t' read -r id date url title; do
  [ -n "$id" ] || continue
  case "$have_ids" in *" $id "*) continue ;; esac
  digits="$(printf '%s' "$title" | tr -cd '0-9')"
  case "$SKIP_IDS" in *" $id "*) echo "  on the skip list: $id  $title"; continue ;; esac
  [ -n "$digits" ] && case "$have_dates" in *" $digits "*) echo "  already have by date: $id  $title"; continue ;; esac
  todo+=("$id"$'\t'"$date"$'\t'"$url"$'\t'"$title")
done <<< "$new"

echo
if [ "${#todo[@]}" -eq 0 ]; then echo "Nothing new."; exit 0; fi
echo "New: ${#todo[@]}"
for row in "${todo[@]}"; do
  IFS=$'\t' read -r id date url title <<< "$row"
  echo "  $id  $date  $title"
done
[ "$LIST" = 1 ] && exit 0

# --- download -------------------------------------------------------------
failed=0
for row in "${todo[@]}"; do
  IFS=$'\t' read -r id date url title <<< "$row"
  name="$id $(printf '%s' "$title" | sed 's/[\/:*?"<>|\\]/-/g').mp4"
  part="$VIDEOS/$name.part"
  echo; echo "== $name"

  read -r code size <<< "$(curl -sIL --max-time 60 -w '%{http_code} %header{content-length}' -o /dev/null "$url")"
  if [ "$code" = 200 ] && [ "$(stat -f %z "$part" 2>/dev/null)" != "$size" ]; then
    code="$(curl -fL -# -C - --retry 3 -o "$part" -w '%{http_code}' "$url")"
  fi

  case "$code" in
    202|401|403|429)
      echo "Cablecast refused this download (HTTP $code). Stopping here; retrying right away will not help." >&2
      echo "To get it by hand, open  $SITE/internetchannel/show/$id?site=1" >&2
      echo "and save the video as    Input/Videos/$name" >&2
      exit 3 ;;
  esac

  if [ -n "$size" ] && [ "$(stat -f %z "$part" 2>/dev/null)" = "$size" ]; then
    mv "$part" "$VIDEOS/$name"
    echo "   saved, $(du -h "$VIDEOS/$name" | cut -f1 | tr -d ' ')"
  else
    echo "   incomplete (HTTP $code). Re-run to resume." >&2
    failed=$((failed + 1))
  fi
done

echo; echo "Done: $(( ${#todo[@]} - failed )) downloaded, $failed incomplete."
[ "$failed" = 0 ]
