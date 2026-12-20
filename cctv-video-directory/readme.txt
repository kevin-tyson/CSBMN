=== CCTV Video Directory ===
Contributors: kevintyson
Requires at least: 6.2
Requires PHP: 7.4
Stable tag: 2.0.0
License: GPLv2 or later

Faceted search of the Claremont CCTV video library, flagging videos that have a page in the Claremont School Board Meeting Navigator.

== Installation ==
1. In WordPress, go to Plugins > Add New Plugin > Upload Plugin.
2. Select cctv-video-directory.zip, install it (choose "Replace current with uploaded" over an older version) and activate it.
3. Put this in a Shortcode block or Divi Code module on a full-width page:
   [cctv_directory]
   On the home page it shows the short version: search, folded filters and the six newest videos. Elsewhere, [cctv_directory compact="1"] does the same.

== How it stays current ==
assets/index.html is a complete one-page application with the whole catalog inside, so it works as soon as the plugin is active. It also works on its own, opened from disk or put on any web server.

Once a day WordPress asks Cablecast for the 200 most recent shows, rechecks 100 older ones in rotation, and reads the Meeting Navigator index. Settings > CCTV Directory shows the result of the last refresh and has a Refresh now button. WordPress scheduled tasks depend on site visits.

Each visitor's browser also asks Cablecast for the 60 most recent shows and reads the Navigator index, so new videos and meeting pages appear even between refreshes.

If a source is unreachable the list is left as it was.

== How meeting pages are matched ==
Navigator pages are named "<show id> <title>.HTML", and the show id is the video. A page without an id is opened once and matched by the Cablecast link in its "Recording" line. Dates and titles are never used to guess.

== External services ==
Public show data and thumbnails come from https://reflect-claremont.cablecast.tv (the JSON API, not the gallery pages, which are closed to scripts). Meeting pages come from https://csbmn.claremontv.org/. Searches stay in the visitor's browser.

== Changelog ==
= 2.0.0 =
* Faceted search by program, meeting page, year and length.
* Reads the Cablecast JSON API. The gallery pages used by 1.x have been behind a bot challenge since November 2026, which stopped every refresh.
* Lists every show with a video, not only those in the curated galleries. 32 meetings from 2015-2018 were missing for that reason and so were never flagged.
* Visitors no longer keep an old list in browser storage.
* Removed: regular-expression search, the channel filter (the API does not say which channel a show is on), and the "Update video list" button.
