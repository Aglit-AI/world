# Screenshot proof

Use browser.openQAWindow at https://world.dev.aglit.ai/src/guestQA.html?dev=1. Check iframe visibility. Capture matching views before and after. Close QA in finally. If unavailable, keep building and leave proof open.

```sh
swift tools/compare-world.swift "$dir/before.png" "$dir/after.png" "$dir/pair.jpg" "$dir/reference.jpg"
```

Save the exact photo, plan or aerial used for this detail. Show it above matched gameplay in ONE JPEG. On Windows use the same layout. Inspect all three panels. Only when no relevant image exists, use --inferred instead of the reference path and say what you inferred. Attach the JPEG to mark_done via proof.filePath alone. Cite source and change in one line. Use separate visual milestones for the source screenshot, Dev baseline and rendered change. Attach each image to its own completed todo with proof.filePath and include the image inline in the corresponding progress message. Send the final comparison once. Keep logs and patches off the todo list. If the change is not live, label the current view as a baseline and identify the blocker. Never present an unverified implementation as rendered.

## Private map audit · v1

For each new or revised minimap, use a separate file per level and revision in a private folder under `tools/_local/map-audit/<ticket>/<site>/<revision>/`. If unavailable, use private task storage and attach the results directly. From the registered root, set `dir` to that folder and use a fresh filename.

```sh
node tools/map-audit.mjs template > "$dir/L1.json"
# Fill the template before scoring.
node tools/map-audit.mjs score "$dir/L1.json"
```

Include builds, camera pose, source IDs, reasons and limitations. Attach matched scene and map views with the same camera, heading and scale. Use local image basenames. Leave missing views blank. Preserve the original revision for a deferred comparison. Never fabricate proof. Keep unverified walks pending and continue implementation. Lead the final review with before and after, the change and the scored receipt.

The tool weights footprint 20, elevation 15, layout 25, connections 15, openings 15 and facilities including bathrooms 10. Grade each as direct (100%), corroborated (80%), inferred (50%), weak (20%) or unknown (0%). Explain each grade, including conflicts. For mixed evidence use the weakest material claim. Use na only when genuinely inapplicable, with a reason. Unknown bathrooms still count. The weighted mean over applicable categories reflects evidence support, not gameplay approval.

[Specialist coverage examples](COVERAGE-REFERENCE.md)
