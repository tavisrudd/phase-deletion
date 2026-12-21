SHELL := /bin/bash
.PHONY: pdf check standalone
export SOURCE_DATE_EPOCH := 1797811200
export FORCE_SOURCE_DATE := 1
pdf check:
	@set -eu; out=$$(mktemp -d); trap 'rm -rf "$$out"' EXIT; \
	cp *.tex "$$out"/; \
	if [ -d notation ]; then mkdir "$$out/notation"; cp notation/*.tex "$$out/notation"/; fi; \
	(cd "$$out" && latexmk -norc -pdf -interaction=nonstopmode -halt-on-error main.tex); \
	if grep -En -m 10 'Warning:|Overfull|Missing character|^!' "$$out/main.log"; then exit 1; fi; \
	if [ "$@" = pdf ]; then cp "$$out/main.pdf" .; \
	else cmp "$$out/main.pdf" main.pdf; fi; \
	sha256sum main.pdf

# The standalone page and the Reader use the same parity calculation.
# Emit only the decoder and the offline entry point, without the Reader guide.
define decoder
{ echo "// Generated from interactive/figure.js by make standalone."; \
  sed -n '1p; /^function parityDiagram()/,/^}/p; /^const PUBLIC=/,$$p' interactive/figure.js; }
endef

standalone:
	@$(decoder) > interactive/flow.js.tmp && mv interactive/flow.js.tmp interactive/flow.js

check: check-decoder
.PHONY: check-decoder
check-decoder:
	@$(decoder) | cmp - interactive/flow.js || { echo "Run make standalone to refresh the decoder."; exit 1; }
