# This project's own targets, which the Makefile includes. The template never
# changes this file. To add a check to `make check`, name its target here:
#
#   CHECKS += links
#
#   .PHONY: links
#   links: installed ## Links, by some tool
#   	some-tool docs

PLAYWRIGHT := node_modules/.bin/playwright
# CI adds --with-deps, for the system libraries that the browser needs on Linux.
PLAYWRIGHT_INSTALL_FLAGS ?=

.PHONY: browser
browser: installed ## Install the browser for `make e2e` (network)
	$(PLAYWRIGHT) install --only-shell $(PLAYWRIGHT_INSTALL_FLAGS) chromium

# Not one of the CHECKS, because the agent sandbox cannot start a browser.
.PHONY: e2e
e2e: build ## Browser tests of the built site
	$(PLAYWRIGHT) test
