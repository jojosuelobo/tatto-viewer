#!/bin/sh
set -e
node migrate.mjs
exec node server.js
