# Legacy Mighty Decks references

This directory is not a runtime card catalog. The local editor reads standard
card data and resources from the pinned `@mighty-decks/components` Git package.

The CSV files remain historical and authoring references while the migration
audit reports unmatched legacy Outcomes, Effects, and Stunts. They must not be
used as a fallback at runtime. Actor rows and asset rows have package matches,
but remain until their inbound-reference and coverage review is complete.

The two rules-guide filenames are forwarders to generated package resources.
See [the integration guide](../../docs/mighty-decks-components.md) and run
`pnpm cards:audit` before changing or retiring a reference file.
