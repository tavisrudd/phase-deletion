# Linear Broadcasts from Quantum Circuits with Odd Prime-Power Phases

[![DOI](https://img.shields.io/badge/DOI-10.5281%2Fzenodo.25503347-blue.svg)](https://doi.org/10.5281/zenodo.25503347) · Originally published 2026-12-21 ([10.5281/zenodo.25503348](https://doi.org/10.5281/zenodo.25503348))

Tavis Rudd · December 2026

[Read the paper (PDF)](https://tavisrudd.github.io/phase-deletion/main.pdf) · [Source](main.tex)

A sender encodes a binary string in a quantum message using a fixed Clifford circuit augmented by diagonal gates. Suppose the orders of all added gates divide a common odd prime power. We prove that one list of parities serves every receiver who can decode a function without error given classical side information. The list costs at most one bit per transmitted qubit and agrees on inputs with identical messages. We extract it in polynomial time by deleting the added gates and tracking Pauli operators. This rules out exact Toffoli synthesis with Clifford gates and the single-qubit phase gate of order twelve, even with clean ancillas. This gate factors into a Clifford phase and a phase of order three. For coherent encoders the same deletion preserves every exactly correctable erasure pattern.

## Overview

Two bits suffice to send both inputs to AND. Can the sender instead prepare just the answer padded with a zero? The three inputs giving zero would have identical messages. Any linear map agreeing on those inputs must also agree on the fourth. The circuit therefore cannot prepare the padded answer.

The proof uses the overlap of two messages and their squared distance. After the extra phases are deleted, each nonzero test value is a power of two. This makes it possible to read off a linear message by propagating Pauli operators backwards from the transmitted wires.

## Rebuild

Run `nix develop path:./toolchain#manuscript --command make pdf` to rebuild the paper. Run `nix develop path:./toolchain#manuscript --command make check` to rebuild it in a temporary directory and compare it byte for byte with the included PDF.

Open [the parity example](interactive/decoding.html) in a browser to test which answers a receiver can recover. Run `make standalone` after editing the decoder in `interactive/figure.js` to refresh the offline copy. The `check` target verifies that the two agree.

## AI assistance

This project was developed with extensive assistance from OpenAI Codex and
Anthropic Claude. Under the author's direction, the systems assisted with
proof exploration, literature research, exact computation, verification,
and manuscript drafting and revision. The author checked the resulting
arguments, computations, code, and cited sources, reviewed and edited all
AI-assisted material, and assumes responsibility for all content.

## Citation

Tavis Rudd, *Linear broadcasts from quantum circuits with odd prime-power phases*, preprint, December 2026.

## License

Creative Commons Attribution 4.0 International. [License text](LICENSE)
