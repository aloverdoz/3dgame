#!/bin/sh
set -eu
cd "$(dirname "$0")"
node export-native.js
node_modules/.bin/esbuild bots.js --bundle --platform=node --outfile=../native/bots.cjs
node test.js
node native-test.js
node maps-test.js
node field-test.js
