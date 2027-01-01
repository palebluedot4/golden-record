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

# Not one of the CHECKS: those run each time Claude stops, and in a CI workflow that
# installs no browser.
.PHONY: e2e
e2e: build ## Browser tests of the built site
ifdef SANDBOX_RUNTIME
# Chromium in one process, as playwright.config.ts starts it here, ends with its
# first page. So each test is a shard, which has a browser of its own.
	n=$$($(PLAYWRIGHT) test --list | sed -n 's/^Total: \([0-9]*\) test.*/\1/p') && \
	test "$$n" -gt 0 && \
	seq "$$n" | xargs -P 6 -I {} $(PLAYWRIGHT) test --fully-parallel \
		--shard={}/"$$n" --output=.cache/playwright/{}
else
	$(PLAYWRIGHT) test
endif
