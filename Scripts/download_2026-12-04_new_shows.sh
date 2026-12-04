#!/bin/bash
#
# Copyright 2026 Kevin Tyson
# SPDX-License-Identifier: Apache-2.0
#
# download_2026-12-04_new_shows.sh - fetch the three school recordings the
# 2026-12-04 Cablecast check found, into Input/Videos.
#
#   17759  Claremont School Board Policy Committee 12/2/26       (event 2026-12-02)
#   17751  Claremont School Board - 12/2/26                      (event 2026-12-02)
#   17736  Claremont School Board Finance Committee - 11/21/26   (event 2026-11-21)
#
# Run it in Terminal on the Mac. Cablecast refuses the cloud and Cowork shells
# with HTTP 403.
#
#     cd "/Volumes/BigData/Cowork Projects/Government Transparency Project"
#     bash Scripts/download_2026-12-04_new_shows.sh --dry-run   # check first
#     bash Scripts/download_2026-12-04_new_shows.sh             # download
#
# download_shows.sh does the work: it looks up each show's progressive vod.mp4
# through the CablecastAPI, saves "<id> <title>.mp4", skips anything already
# downloaded or transcribed, and resumes a .part file if you re-run after an
# interruption. Any extra flag (--dry-run, --force) is passed through to it.
# ---------------------------------------------------------------------------
set -uo pipefail

IDS="17759 17751 17736"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
HELPER="$HERE/download_shows.sh"

[ -f "$HELPER" ] || { echo "Missing $HELPER - this script needs it to do the download." >&2; exit 1; }

exec bash "$HELPER" "$@" $IDS
