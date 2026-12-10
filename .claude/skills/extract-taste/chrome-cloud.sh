#!/bin/sh
# Local addition (not upstream): Chromium in the root cloud container needs --no-sandbox.
exec "${CHROME_BIN:-/opt/pw-browsers/chromium}" --no-sandbox "$@"
