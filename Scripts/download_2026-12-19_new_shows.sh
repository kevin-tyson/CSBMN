#!/bin/bash
#
# Copyright 2026 Kevin Tyson
# SPDX-License-Identifier: Apache-2.0
#
# download_2026-12-19_new_shows.sh - fetch the two new school recordings the
# 2026-12-19 Cablecast check listed as ready, into Input/Videos.
#
#   17778  Claremont School Board - 12/16/26                   (event 2026-12-16)
#   17777  Claremont School Board Finance Committee - 12/12/26 (event 2026-12-12)
#
# 17574 (Handbook Discussion - 9/2/26) is left out on purpose until Kevin
# decides whether to keep it; its transcript is in Input/_to_delete. 17777 was
# also in the 2026-12-15 to 2026-12-18 scripts; download_shows.sh skips it if
# one of those already fetched it.
#
# Run it in Terminal on the Mac. Cablecast refuses the cloud and Cowork shells
# with HTTP 403.
#
#     cd "/Volumes/BigData/Cowork Projects/Government Transparency Project"
#     bash Scripts/download_2026-12-19_new_shows.sh --dry-run   # check first
#     bash Scripts/download_2026-12-19_new_shows.sh             # download
#
# download_shows.sh does the work: it looks up each show's progressive vod.mp4
# through the CablecastAPI, saves "<id> <title>.mp4", skips anything already
# downloaded or transcribed, and resumes a .part file if you re-run after an
# interruption. Any extra flag (--dry-run, --force) is passed through to it.
# ---------------------------------------------------------------------------
set -uo pipefail

IDS="17778 17777"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
HELPER="$HERE/download_shows.sh"

[ -f "$HELPER" ] || { echo "Missing $HELPER - this script needs it to do the download." >&2; exit 1; }

exec bash "$HELPER" "$@" $IDS
