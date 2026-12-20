#!/bin/bash
#
# Copyright 2026 Kevin Tyson
# SPDX-License-Identifier: Apache-2.0
#
# download_2026-12-15_new_shows.sh - fetch the two school recordings the
# 2026-12-15 Cablecast check listed as ready, into Input/Videos.
#
#   17777  Claremont School Board Finance Committee - 12/12/26    (event 2026-12-12)
#   17574  Claremont School Board - Handbook Discussion - 9/2/26  (event 2026-09-02)
#
# Note: 17777 is new since the 2026-12-14 check. 17574 is the same show as in
# the 2026-12-07, 2026-12-11 and 2026-12-14 scripts. An earlier local file for
# 17574 held a 92-minute CCTV movie broadcast, not the 50-minute handbook
# discussion (see MAP.md, 9/2/26 section). Cablecast listed its video at 3004
# seconds (50:04) on 2026-12-15; check the length after downloading. If 17574
# was dropped on purpose, take it out of IDS below and add it to EXCLUDE_IDS
# in download_untranscribed_videos.sh.
#
# Run it in Terminal on the Mac. Cablecast refuses the cloud and Cowork shells
# with HTTP 403.
#
#     cd "/Volumes/BigData/Cowork Projects/Government Transparency Project"
#     bash Scripts/download_2026-12-15_new_shows.sh --dry-run   # check first
#     bash Scripts/download_2026-12-15_new_shows.sh             # download
#
# download_shows.sh does the work: it looks up each show's progressive vod.mp4
# through the CablecastAPI, saves "<id> <title>.mp4", skips anything already
# downloaded or transcribed, and resumes a .part file if you re-run after an
# interruption. Any extra flag (--dry-run, --force) is passed through to it.
# ---------------------------------------------------------------------------
set -uo pipefail

IDS="17777 17574"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
HELPER="$HERE/download_shows.sh"

[ -f "$HELPER" ] || { echo "Missing $HELPER - this script needs it to do the download." >&2; exit 1; }

exec bash "$HELPER" "$@" $IDS
