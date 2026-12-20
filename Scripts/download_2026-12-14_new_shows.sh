#!/bin/bash
#
# Copyright 2026 Kevin Tyson
# SPDX-License-Identifier: Apache-2.0
#
# download_2026-12-14_new_shows.sh - fetch the school recording the 2026-12-14
# Cablecast check found, into Input/Videos.
#
#   17574  Claremont School Board - Handbook Discussion - 9/2/26  (event 2026-09-02)
#
# Note: this is the same show as download_2026-12-07_new_shows.sh and
# download_2026-12-11_new_shows.sh. Two earlier downloads of 17574 held a
# 92-minute CCTV movie broadcast, not the 50-minute handbook discussion (see
# MAP.md, 9/2/26 section), and that transcript sits in Input/_to_delete. If
# 17574 was dropped on purpose, add it to EXCLUDE_IDS in
# download_untranscribed_videos.sh instead of running this.
#
# Run it in Terminal on the Mac. Cablecast refuses the cloud and Cowork shells
# with HTTP 403.
#
#     cd "/Volumes/BigData/Cowork Projects/Government Transparency Project"
#     bash Scripts/download_2026-12-14_new_shows.sh --dry-run   # check first
#     bash Scripts/download_2026-12-14_new_shows.sh             # download
#
# download_shows.sh does the work: it looks up each show's progressive vod.mp4
# through the CablecastAPI, saves "<id> <title>.mp4", skips anything already
# downloaded or transcribed, and resumes a .part file if you re-run after an
# interruption. Any extra flag (--dry-run, --force) is passed through to it.
# ---------------------------------------------------------------------------
set -uo pipefail

IDS="17574"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
HELPER="$HERE/download_shows.sh"

[ -f "$HELPER" ] || { echo "Missing $HELPER - this script needs it to do the download." >&2; exit 1; }

exec bash "$HELPER" "$@" $IDS
